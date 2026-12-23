function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-lg motion-safe:animate-pulse ${className}`}
      style={{ backgroundColor: '#e2e8f0' }}
    />
  )
}

export default Skeleton