const store = require('../models/store')

function list() {
  return [...store.categories]
}

function getById(id) {
  return store.categories.find((c) => c.id === Number(id)) || null
}

module.exports = { list, getById }
