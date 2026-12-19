export default function Steps({ at }) {
  return (<ol className="steps" aria-label="Progress">
    {['Bag', 'Checkout', 'Done'].map((n, i) => <li key={n} className={i <= at ? 'on' : ''} aria-current={i === at ? 'step' : undefined}>{n}</li>)}
  </ol>)
}
