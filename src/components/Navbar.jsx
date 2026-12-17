import { Link } from 'react-router'

function Navbar({ user, canUseSales, handleLogout }) {
  return (
    <nav>
      <Link to='/'>Homepage</Link>
      {user 
      ? 
      (<>
        <Link to='/dashboard'>Dashboard</Link>
        {canUseSales && <Link to='/pos'>POS</Link>}
        {canUseSales && <Link to='/orders'>Orders</Link>}
        <Link to='/products'>Products</Link>
        <Link to='/categories'>Categories</Link>
        <Link to='/stock-movements'>Stock Movements</Link>
        <Link to='/inventory'>Inventory</Link>
      <button onClick={handleLogout}>Sign Out</button>
      </>) : 
      (<>
        <Link to='/sign-up'>Sign Up</Link>
        <Link to='/sign-in'>Sign In</Link>
      </>)}
    </nav>
  )
}

export default Navbar
