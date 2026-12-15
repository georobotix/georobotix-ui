<script setup lang="ts">
// Date and time input, to the second, in UTC. The value is an ISO 8601 string
// (e.g. "2026-12-14T08:02:11.000Z") or undefined when empty, so callers never handle date objects.
// Type each part (year, month, day, hours, minutes, seconds) with the keyboard, or open the picker
// to choose a day in the calendar and set the time below it.
import { computed, ref, shallowRef, useId } from 'vue';
import {
  CalendarDateTime,
  type DateValue,
  parseAbsolute,
  Time,
  toCalendarDate,
  toZoned,
  type ZonedDateTime,
} from '@internationalized/date';
import { CalendarIcon, XIcon } from '@lucide/vue';
import { DateFieldInput, DateFieldRoot, TimeFieldInput, TimeFieldRoot, type TimeValue } from 'reka-ui';
import { Button, Calendar, Label, Popover, PopoverContent, PopoverTrigger } from '@/components/ui';
import { cn } from '@/lib/utils';

const TIME_ZONE = 'UTC';

const props = withDefaults(
  defineProps<{
    label?: string;
    /** Shown while the field is empty and not focused, e.g. "Auto · earliest available". */
    placeholder?: string;
    /** Earliest allowed value, as an ISO 8601 string. */
    min?: string;
    /** Latest allowed value, as an ISO 8601 string. */
    max?: string;
    /** Shows the clear button while there is a value. */
    clearable?: boolean;
    /** Locale that sets the order of the parts. The default shows "yyyy-mm-dd, hh:mm:ss". */
    locale?: string;
    disabled?: boolean;
    invalid?: boolean;
    error?: string;
  }>(),
  {
    label: 'Date & time',
    placeholder: '',
    clearable: true,
    locale: 'en-CA',
    disabled: false,
    invalid: false,
  }
);

const model = defineModel<string | undefined>();
const id = useId();

/** The ISO string as a UTC date-time, or undefined when it is empty or not a date. */
function toZonedValue(iso: string | undefined): ZonedDateTime | undefined {
  if (!iso) return undefined;
  try {
    return parseAbsolute(iso, TIME_ZONE);
  } catch {
    return undefined;
  }
}

const value = computed<ZonedDateTime | undefined>({
  get: () => toZonedValue(model.value),
  set: (date) => {
    model.value = date ? date.toAbsoluteString() : undefined;
  },
});

// DateFieldRoot is typed with any DateValue; it gives back the kind it was given (ZonedDateTime).
const fieldValue = computed({
  get: () => value.value as DateValue | undefined,
  set: (date: DateValue | undefined) => {
    value.value = date ? toZoned(date, TIME_ZONE) : undefined;
  },
});

const minValue = computed(() => toZonedValue(props.min));
const maxValue = computed(() => toZonedValue(props.max));

/* PICKER: calendar and time */
const pickerOpen = ref(false);
const calendarDate = computed(() => (value.value ? toCalendarDate(value.value) : undefined));

// Time set in the picker before any day is picked. Applied when a day is picked.
const pendingTime = shallowRef(new Time(0, 0, 0));

/** The picker's time: the value's own time, or the pending one while there is no value. */
const pickerTime = computed({
  get: (): TimeValue =>
    value.value ? new Time(value.value.hour, value.value.minute, value.value.second) : pendingTime.value,
  set: (time: TimeValue | undefined) => {
    if (!time) return; // Cleared or partly typed: keep the last time
    const parts = { hour: time.hour, minute: time.minute, second: time.second };
    if (value.value) value.value = value.value.set(parts);
    else pendingTime.value = new Time(parts.hour, parts.minute, parts.second);
  },
});

/** Sets the day picked in the calendar, with the picker's time. The picker stays open to set the time. */
function pickDay(day: DateValue | undefined) {
  if (!day) return;
  const time = pickerTime.value;
  value.value = toZoned(
    new CalendarDateTime(day.year, day.month, day.day, time.hour, time.minute, time.second),
    TIME_ZONE
  );
}

const isEmpty = computed(() => !value.value);
</script>

<template>
  <!-- content-start: extra row height (e.g. a neighbour's error) goes below, so nothing moves -->
  <div class="grid content-start gap-2">
    <div class="flex items-center gap-2">
      <Label :for="id">{{ label }}</Label>
      <slot name="label-append" />
    </div>
    <DateFieldRoot
      :id="id"
      v-slot="{ segments }"
      v-model="fieldValue"
      granularity="second"
      :hour-cycle="24"
      hide-time-zone
      :locale="locale"
      :min-value="minValue"
      :max-value="maxValue"
      :disabled="disabled"
      :aria-invalid="invalid"
      data-slot="date-time-control"
      :class="
        cn(
          'group relative flex h-9 w-full min-w-0 items-center gap-1 rounded-md border border-input bg-transparent pr-1 pl-3 text-base shadow-xs transition-[color,box-shadow] outline-none md:text-sm dark:bg-input/30',
          'focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
          'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
          'data-[invalid]:border-destructive',
          'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'
        )
      "
    >
      <!-- The parts. While empty they are hidden behind the placeholder, until the field is focused. -->
      <div
        class="flex flex-1 items-center tabular-nums"
        :class="isEmpty && placeholder ? 'opacity-0 group-focus-within:opacity-100' : ''"
      >
        <template v-for="item in segments" :key="item.part">
          <DateFieldInput v-if="item.part === 'literal'" :part="item.part" class="text-muted-foreground">
            {{ item.value }}
          </DateFieldInput>
          <DateFieldInput
            v-else
            :part="item.part"
            class="rounded-sm px-0.5 outline-none focus:bg-accent focus:text-accent-foreground data-[placeholder]:text-muted-foreground"
          >
            {{ item.value }}
          </DateFieldInput>
        </template>
      </div>
      <span
        v-if="isEmpty && placeholder"
        class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground group-focus-within:hidden"
      >
        {{ placeholder }}
      </span>

      <span class="text-xs text-muted-foreground">UTC</span>
      <Button
        v-if="clearable && !isEmpty"
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label="Clear"
        :disabled="disabled"
        @click="value = undefined"
      >
        <XIcon />
      </Button>
      <Popover v-model:open="pickerOpen">
        <PopoverTrigger as-child>
          <Button type="button" variant="ghost" size="icon-xs" aria-label="Pick a date and time" :disabled="disabled">
            <CalendarIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="end">
          <Calendar
            :model-value="calendarDate"
            :default-placeholder="calendarDate"
            :min-value="minValue ? toCalendarDate(minValue) : undefined"
            :max-value="maxValue ? toCalendarDate(maxValue) : undefined"
            layout="month-and-year"
            initial-focus
            @update:model-value="pickDay"
          />
          <!-- Time of day, applied to the picked day -->
          <div class="flex items-end gap-2 border-t p-3">
            <div class="grid flex-1 gap-1.5">
              <Label :for="`${id}-time`" class="text-xs text-muted-foreground">Time (UTC)</Label>
              <TimeFieldRoot
                :id="`${id}-time`"
                v-slot="{ segments }"
                v-model="pickerTime"
                granularity="second"
                :hour-cycle="24"
                hide-time-zone
                :locale="locale"
                class="flex h-9 items-center rounded-md border border-input bg-transparent px-3 text-sm tabular-nums shadow-xs outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30"
              >
                <template v-for="item in segments" :key="item.part">
                  <TimeFieldInput v-if="item.part === 'literal'" :part="item.part" class="text-muted-foreground">
                    {{ item.value }}
                  </TimeFieldInput>
                  <TimeFieldInput
                    v-else
                    :part="item.part"
                    class="rounded-sm px-0.5 outline-none focus:bg-accent focus:text-accent-foreground data-[placeholder]:text-muted-foreground"
                  >
                    {{ item.value }}
                  </TimeFieldInput>
                </template>
              </TimeFieldRoot>
            </div>
            <Button type="button" size="sm" class="h-9" @click="pickerOpen = false">Done</Button>
          </div>
        </PopoverContent>
      </Popover>
    </DateFieldRoot>
    <p v-if="invalid && error" class="text-sm text-destructive">
      {{ error }}
    </p>
  </div>
</template>
