import http from 'k6/http'
import { sleep } from 'k6'

export const options = {
  vus: Number(__ENV.VUS || 50),
  duration: __ENV.DURATION || '30s'
}

export default function () {
  http.get('http://localhost:8080/actuator/health')
  sleep(1)
}


