import axios from 'axios'

const BASE = 'http://127.0.0.1:8000'

export const seedData = () => 
  axios.post(`${BASE}/seed`)

export const getRisk = (userId) => 
  axios.get(`${BASE}/risk/${userId}`)

export const getSummary = (userId) => 
  axios.get(`${BASE}/summary/${userId}`)

export const ingestLog = (data) => 
  axios.post(`${BASE}/ingest`, data)