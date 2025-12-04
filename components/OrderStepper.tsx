'use client';

import { Check, Clock, ChefHat, Package, Truck, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = [
  { key: 'EN_ATTENTE', icon: Clock },
  { key: 'EN_PREPARATION', icon: ChefHat },
  { key: 'PRET_A_ENVOYER', icon: Package },
  { key: 'PRETE', icon: Package },
  { key: 'EN_LIVRAISON', icon: Truck },
  { key: 'LIVREE', icon: CheckCircle2 },
] as const;

type OrderStatus = typeof STEPS[number]['key'] | 'ANNULEE';

interface OrderStepperProps {
  currentStatus: OrderStatus;
  t: any;
  locale: string;
}

export function OrderStepper({ currentStatus, t, locale }: OrderStepperProps) {
  if (currentStatus === 'ANNULEE') {
    return (
      <div className="w-full bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-sm font-medium text-red-900 text-center">
          {t.order.status.ANNULEE}
        </p>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((step) => step.key === currentStatus);

  return (
    <div className="w-full">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          {STEPS.map((step, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex-1 flex flex-col items-center min-w-0">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center border-2 mb-1 transition-all duration-300',
                    isCompleted
                      ? 'bg-green-500 border-green-500 text-white'
                      : isCurrent
                      ? 'bg-blue-50 border-blue-500 text-blue-600'
                      : 'bg-gray-50 border-gray-200 text-gray-400'
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <p
                  className={cn(
                    'text-[10px] sm:text-xs text-center truncate max-w-[72px] sm:max-w-[96px]',
                    isCompleted && 'text-green-600',
                    isCurrent && 'text-blue-700',
                    !isCompleted && !isCurrent && 'text-gray-400'
                  )}
                >
                  {t.order.stepper[
  step.key === 'EN_ATTENTE'
    ? 'waiting'
    : step.key === 'EN_PREPARATION'
    ? 'preparing'
    : step.key === 'PRET_A_ENVOYER'
    ? 'waitingDriver'   // 🚀 Correct: En attente du chauffeur
    : step.key === 'PRETE'
    ? 'readyForPickup'  // 🚀 Correct: Prête pour retrait
    : step.key === 'EN_LIVRAISON'
    ? 'delivering'
    : 'delivered'
]}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
