import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { action, userData } = await req.json();

    if (action === 'create') {
      const { email, password, full_name, role, whatsapp_number, is_active } = userData;

      // 1) Create auth user (trigger will auto-create in public.users)
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          role,
        },
      });

      if (authError) {
        throw authError;
      }

      // 2) Wait for trigger to execute and verify user exists (with retries)
      let dbUser = null;
      let attempts = 0;
      const maxAttempts = 10;

      while (attempts < maxAttempts) {
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.user.id)
          .maybeSingle();

        if (existingUser) {
          dbUser = existingUser;
          break;
        }

        attempts++;
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      if (!dbUser) {
        // Trigger didn't create user, so we create it manually
        const { data: insertedUser, error: insertError } = await supabase
          .from('users')
          .insert({
            id: authUser.user.id,
            email,
            password_hash: null,
            full_name,
            role,
            whatsapp_number: whatsapp_number || null,
            is_active,
          })
          .select()
          .single();

        if (insertError) {
          await supabase.auth.admin.deleteUser(authUser.user.id);
          throw insertError;
        }

        dbUser = insertedUser;
      } else {
        // 3) Update the user with correct data
        const { data: updatedUser, error: updateError } = await supabase
          .from('users')
          .update({
            full_name,
            role,
            whatsapp_number: whatsapp_number || null,
            is_active,
          })
          .eq('id', authUser.user.id)
          .select()
          .single();

        if (updateError) {
          await supabase.auth.admin.deleteUser(authUser.user.id);
          throw updateError;
        }

        dbUser = updatedUser;
      }

      if (role === 'LIVREUR') {
        const { error: courierError } = await supabase.from('couriers').insert({
          user_id: authUser.user.id,
          whatsapp_number: whatsapp_number || null,
          is_active: true,
        });

        if (courierError) {
          console.error('Courier insert error:', courierError);
        }
      }

      return new Response(
        JSON.stringify({ success: true, user: dbUser }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    } else if (action === 'update') {
      const { id, email, password, full_name, role, whatsapp_number, is_active } = userData;

      const updateData: any = {
        email,
        user_metadata: {
          full_name,
          role,
        },
      };

      if (password) {
        updateData.password = password;
      }

      const { error: authError } = await supabase.auth.admin.updateUserById(id, updateData);

      if (authError) {
        throw authError;
      }

      const { data: dbUser, error: dbError } = await supabase
        .from('users')
        .update({
          email,
          full_name,
          role,
          whatsapp_number: whatsapp_number || null,
          is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (dbError) {
        throw dbError;
      }

      return new Response(
        JSON.stringify({ success: true, user: dbUser }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    } else if (action === 'delete') {
      const { id } = userData;

      const { error: dbError } = await supabase.from('users').delete().eq('id', id);

      if (dbError) {
        throw dbError;
      }

      const { error: authError } = await supabase.auth.admin.deleteUser(id);

      if (authError) {
        console.error('Auth delete error:', authError);
      }

      return new Response(
        JSON.stringify({ success: true }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
