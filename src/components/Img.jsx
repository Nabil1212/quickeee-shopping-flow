import { useEffect, useState } from 'react'
// Uses a real photo (same name, .jpg) if one exists; otherwise falls back to the built-in SVG art.
export default function Img({ src, ...rest }) {
  const [bad, setBad] = useState(false)
  useEffect(() => setBad(false), [src])
  return <img src={bad ? src : src.replace(/\.svg$/, '.jpg')} onError={() => setBad(true)} {...rest} />
}
