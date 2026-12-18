<script setup lang="ts">
import { useStudioIcon, useStudioIcons } from '../../../playground-icons'
import { usePlaygroundToast } from '../../../playground-toast'
import type { DropdownMenuItem } from '@nuxt/ui'

const studioIcons = useStudioIcons()

const appConfig = useAppConfig()

const toast = usePlaygroundToast()

const input = ref('')
const files = ref<File[]>([])
const prompt = useTemplateRef('prompt')
const awsMarketplace = ref(true)
const claudeInChrome = ref(true)
const webSearch = ref(true)

const models = [
  { value: 'opus-5', label: 'Opus 5', description: 'Deep reasoning and hard problems' },
  { value: 'sonnet-5', label: 'Sonnet 5', description: 'Balanced speed and intelligence' },
  { value: 'haiku-4-5', label: 'Haiku 4.5', description: 'Fastest for everyday tasks' },
]
const legacyModels = [
  { value: 'opus-4-8', label: 'Opus 4.8' },
  { value: 'sonnet-4-6', label: 'Sonnet 4.6' },
]
const efforts = ['Low', 'Medium', 'High', 'Max']

const model = ref('opus-5')
const effort = ref('High')

const activeModel = computed(() => [...models, ...legacyModels].find(m => m.value === model.value))

const modelItems = computed<DropdownMenuItem[][]>(() => [
  models.map(m => ({
    label: m.label,
    description: m.description,
    type: 'checkbox',
    checked: model.value === m.value,
    onUpdateChecked() {
      model.value = m.value
    },
  })),
  [
    {
      label: 'Legacy models',
      get icon() {
        return studioIcons.clock
      },
      children: legacyModels.map(m => ({
        label: m.label,
        type: 'checkbox',
        checked: model.value === m.value,
        onUpdateChecked() {
          model.value = m.value
        },
      })),
    },
    {
      label: 'Effort',
      get icon() {
        return studioIcons.zap
      },
      slot: 'effort',
      children: efforts.map(e => ({
        label: e,
        type: 'checkbox',
        checked: effort.value === e,
        onUpdateChecked() {
          effort.value = e
        },
      })),
    },
  ],
])

const items = computed<DropdownMenuItem[][]>(() => [
  [
    { label: 'Add files or photos', get icon() {
      return studioIcons.paperclip
    }, onSelect: () => prompt.value?.open() },
    {
      label: 'Add to project',
      icon: appConfig.ui.icons.folder,
      children: [
        { label: 'New project', icon: appConfig.ui.icons.plus },
        { label: 'Nuxt UI', icon: appConfig.ui.icons.folder },
      ],
    },
  ],
  [
    {
      label: 'Skills',
      get icon() {
        return resolveIcon('i-lucide-shapes')
      },
      children: [
        { label: 'Canvas design', get icon() {
          return studioIcons.palette
        } },
        { label: 'Slides', get icon() {
          return resolveIcon('i-lucide-presentation')
        } },
        { label: 'PDF', icon: appConfig.ui.icons.file },
      ],
    },
    {
      label: 'Connectors',
      get icon() {
        return resolveIcon('i-lucide-blocks')
      },
      children: [
        [
          { label: 'Add connector', icon: appConfig.ui.icons.plus },
          { label: 'Manage connectors', get icon() {
            return studioIcons.briefcase
          } },
        ],
        [
          {
            label: 'AWS Marketplace',
            icon: 'i-simple-icons-amazon',
            slot: 'switch',
            checked: awsMarketplace.value,
            onSelect(e: Event) {
              e.preventDefault()
              awsMarketplace.value = !awsMarketplace.value
            },
          },
          {
            label: 'Claude in Chrome',
            icon: 'i-simple-icons-googlechrome',
            slot: 'switch',
            checked: claudeInChrome.value,
            onSelect(e: Event) {
              e.preventDefault()
              claudeInChrome.value = !claudeInChrome.value
            },
          },
        ],
        [
          { label: 'Tool access', icon: appConfig.ui.icons.search },
        ],
      ],
    },
    { label: 'Add plugins…', get icon() {
      return resolveIcon('i-lucide-plug')
    } },
  ],
  [
    { label: 'Ask Vercel', icon: 'i-simple-icons-vercel' },
    { label: 'Research', get icon() {
      return resolveIcon('i-lucide-activity')
    } },
    {
      label: 'Web search',
      get icon() {
        return studioIcons.globe
      },
      type: 'checkbox',
      checked: webSearch.value,
      onUpdateChecked(checked: boolean) {
        webSearch.value = checked
      },
    },
  ],
])

function onSubmit() {
  if (!input.value.trim() && !files.value.length) return
  toast.add({ title: 'Message sent' })
  input.value = ''
  files.value = []
}

const resolveIcon = useStudioIcon()
</script>

<template>
  <UChatPrompt
    ref="prompt"
    v-model="input"
    v-model:files="files"
    variant="naked"
    size="md"
    :rows="3"
    autoresize
    :autofocus="false"
    placeholder="Paste a doc, an email, or a question to get started"
    :ui="{ root: 'rounded-none p-2.5 backdrop-filter-none', body: 'p-1.5', base: 'px-0' }"
    @submit="onSubmit"
  >
    <template #footer>
      <div class="flex items-center justify-between gap-2 w-full">
        <div class="flex items-center gap-1">
          <UDropdownMenu
            :items="items"
            :content="{ align: 'start', side: 'top' }"
            :ui="{ content: 'w-60' }"
            size="sm"
          >
            <UButton
              :icon="appConfig.ui.icons.plus"
              color="neutral"
              variant="ghost"
              size="sm"
              square
              aria-label="Add content"
            />

            <template #switch-trailing="{ item }">
              <USwitch
                :model-value="(item as DropdownMenuItem).checked"
                size="sm"
                tabindex="-1"
              />
            </template>
          </UDropdownMenu>

          <UDropdownMenu
            :items="modelItems"
            :content="{ align: 'start', side: 'top' }"
            :ui="{ content: 'w-72' }"
            size="sm"
          >
            <UButton
              color="neutral"
              variant="ghost"
              size="sm"
              :trailing-icon="appConfig.ui.icons.chevronDown"
              class="group"
              :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
            >
              {{ activeModel?.label }} <span class="text-dimmed">{{ effort }}</span>
            </UButton>

            <template #effort-trailing="{ ui }">
              <span class="text-dimmed">{{ effort }}</span>
              <UIcon
                :name="appConfig.ui.icons.chevronRight"
                :class="ui.itemTrailingIcon()"
              />
            </template>
          </UDropdownMenu>
        </div>

        <div class="flex items-center gap-1">
          <UButton
            :icon="studioIcons.mic"
            color="neutral"
            variant="ghost"
            size="sm"
            square
            aria-label="Dictate"
          />
          <UChatPromptSubmit
            v-if="input.trim() || files.length"
            size="sm"
            aria-label="Send"
          />
          <UButton
            v-else
            :icon="resolveIcon('i-lucide-audio-lines')"
            color="neutral"
            variant="ghost"
            size="sm"
            square
            aria-label="Voice mode"
          />
        </div>
      </div>
    </template>
  </UChatPrompt>
</template>
