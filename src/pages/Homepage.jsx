
function Homepage() {
  return (
    <main className="welcome">
      <svg aria-hidden="true" width="76" height="76" viewBox="0 0 76 76" fill="none">
        <rect width="76" height="76" rx="21" fill="var(--primary-dark)" />
        <g stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 56V19h28v37l-7-4-7 4-7-4z" />
          <path d="M31 29h14M31 36h14M31 43h7" />
        </g>
      </svg>
      <h1>Welcome to <span>Daftar</span></h1>
      <p>
        Daftar is a point-of-sale and inventory system for retail teams.
        Ring up sales, issue receipts, and see which products need
        restocking before they sell out.
      </p>
    </main>
  )
}

export default Homepage
