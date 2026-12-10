import 'dotenv/config'
import app from './app.js'
import { startRetentionCleanup } from './retention/retention.scheduler.js'

const port = Number(process.env.PORT ?? 3000)

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`)
  startRetentionCleanup()
})
