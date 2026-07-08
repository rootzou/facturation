import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function ProductsTest() {
  const [data, setData] = useState('Loading...')

  useEffect(() => {
    api.get('/products?limit=100')
      .then(res => setData(JSON.stringify(res).substring(0, 500)))
      .catch(err => setData('Error: ' + JSON.stringify(err).substring(0, 200)))
  }, [])

  return <pre style={{padding:20, whiteSpace:'pre-wrap', wordBreak:'break-all'}}>{data}</pre>
}
