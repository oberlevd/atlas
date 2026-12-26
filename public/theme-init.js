try {
  document.documentElement.dataset.theme = localStorage.getItem('vmeste-theme') === 'light' ? 'light' : 'dark';
} catch {
  document.documentElement.dataset.theme = 'dark';
}
