<script setup>
const today = new Date()
const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const formatDay = (monthWeek, weekDay) => {
  switch (monthWeek) {
    case 1:
      if (firstDay.getDay() > weekDay) {
        let currentDay = new Date(
          firstDay.getFullYear(),
          firstDay.getMonth(),
          (firstDay.getDate() - weekDay) * -1,
        )
        return { day: currentDay.getDate(), month: monthNames[currentDay.getMonth()] }
      } else {
        let currentDay = new Date(
          firstDay.getFullYear(),
          firstDay.getMonth(),
          firstDay.getDate() + weekDay - firstDay.getDay(),
        )
        return { day: currentDay.getDate(), month: monthNames[currentDay.getMonth()] }
      }
      break
    default:
      {
        let currentDay = new Date(
          today.getFullYear(),
          today.getMonth(),
          (monthWeek - 1) * 7 + weekDay + 1 - firstDay.getDay(),
        )
        return { day: currentDay.getDate(), month: monthNames[currentDay.getMonth()] }
      }
      break
  }
}
</script>

<template>
  <table>
    <tr v-for="monthWeek in 5" :key="monthWeek">
      <td v-for="weekDay in 7" :key="weekDay">
        <div class="calendar_view_day">
          {{ formatDay(monthWeek, weekDay - 1).day }}
        </div>
        <div class="calendar_view_month">
          {{ formatDay(monthWeek, weekDay - 1).month }}
        </div>
      </td>
    </tr>
  </table>
</template>

<style scoped>
table {
  border-collapse: collapse;
  border: 1px solid lightgray;
}
td,
th {
  border: 1px solid lightgray;
}
</style>
