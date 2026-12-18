<script setup lang="ts">
import { useStudioIcon, useStudioIcons } from '../../../playground-icons'

const studioIcons = useStudioIcons()

const transactions = [
  { name: 'Stripe Payout', category: 'Income', get icon() {
    return resolveIcon('i-lucide-arrow-down-left')
  }, amount: 2400.00 },
  { name: 'Blue Bottle Coffee', category: 'Food & Drink', get icon() {
    return studioIcons.coffee
  }, amount: -8.50 },
  { name: 'Whole Foods Market', category: 'Groceries', get icon() {
    return studioIcons.cart
  }, amount: -64.20 },
  { name: 'Netflix', category: 'Entertainment', get icon() {
    return studioIcons.movie
  }, amount: -19.99 },
]

function format(amount: number) {
  return `${amount < 0 ? '-' : '+'}$${Math.abs(amount).toFixed(2)}`
}

const resolveIcon = useStudioIcon()
</script>

<template>
  <div>
    <div class="p-4">
      <p class="font-semibold text-highlighted">
        Recent transactions
      </p>
      <p class="text-sm text-muted">
        Your latest account activity.
      </p>
    </div>

    <USeparator />

    <ul class="divide-y divide-default">
      <li
        v-for="transaction in transactions"
        :key="transaction.name"
        class="flex items-center gap-3 px-4 py-2.5"
      >
        <UUser
          :name="transaction.name"
          :description="transaction.category"
          :avatar="{ icon: transaction.icon }"
          :ui="{ wrapper: 'min-w-0 flex-1', name: 'truncate', description: 'truncate' }"
          class="min-w-0 flex-1 gap-3"
        />
        <span
          class="text-sm font-medium"
          :class="transaction.amount < 0 ? 'text-highlighted' : 'text-success'"
        >
          {{ format(transaction.amount) }}
        </span>
      </li>
    </ul>
  </div>
</template>
