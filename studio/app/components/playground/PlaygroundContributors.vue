<script setup lang="ts">
const usernames = [
  'benjamincanac', 'romhml', 'noook', 'atinux', 'HugoRCD',
  'sandros94', 'danielroe', 'J-Michalek', 'genu', 'smarroufin',
]
</script>

<template>
  <div class="p-4 space-y-4">
    <div class="flex items-start justify-between">
      <div>
        <p class="font-semibold text-highlighted">
          Contributors
        </p>
        <p class="text-sm text-muted">
          Built by the community.
        </p>
      </div>
      <UBadge
        color="neutral"
        variant="subtle"
      >
        312
      </UBadge>
    </div>

    <div class="flex flex-wrap gap-1.5">
      <UAvatar
        v-for="username in usernames"
        :key="username"
        :alt="username"
      />
      <UAvatar
        text="+300"
        class="text-xs"
      />
    </div>
  </div>
</template>
