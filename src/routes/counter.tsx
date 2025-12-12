import * as fs from 'node:fs'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { get } from 'node:http'
import { use } from 'react'

const filePath = 'counter-data.txt'

async function readCount() {
  return parseInt(
    await fs.promises.readFile(filePath, 'utf-8').catch(() => '0'),
  )
}

const getCount = createServerFn({ method: 'GET' }).handler(async () => {
  return readCount()
})

const updateCount = createServerFn({ method: 'POST' })
  .inputValidator((addBy: number) => addBy)
  .handler(async ({ data }) => {
    const count = await readCount()
    await fs.promises.writeFile(filePath, `${count + data}`)
  })

export const Route = createFileRoute('/counter')({
  component: Counter,
  loader: async () => await getCount(),
})

function Counter() {
  const router = useRouter()
  const state = Route.useLoaderData()

  return (
    <button
      className="px-4 py-2 bg-blue-600 text-white rounded"
      onClick={() => {
        updateCount({ data: 1 }).then(() => {
          router.invalidate()
        })
      }}
    >
      Count: {state}
    </button>
  )
}
