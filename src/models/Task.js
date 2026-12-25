const localDate = () => new Date().toLocaleDateString("en-CA");

export default class Task {
  constructor({ id, title, course, due, priority = "Sedang", done = false }) {
    Object.assign(this, { id, title, course, due, priority, done });
  }
  daysLeft(today = localDate()) { return Math.round((Date.parse(this.due) - Date.parse(today)) / 86400000); }
  isLate(today) { return !this.done && this.daysLeft(today) < 0; }
  isSoon(today) { const d = this.daysLeft(today); return !this.done && d >= 0 && d <= 3; }
}
