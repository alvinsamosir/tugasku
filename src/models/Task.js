export default class Task {
  constructor({ id = Date.now().toString(), title, course, due, done = false }) {
    Object.assign(this, { id, title, course, due, done });
  }
  toggle() { return new Task({ ...this, done: !this.done }); }
  isLate(today = new Date().toLocaleDateString("en-CA")) { return !this.done && this.due < today; }
}
