import { Link } from 'react-router'

function Navbar({ user, canUseSales, isAdmin, canManageEmployees, handleLogout }) {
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
                {isAdmin && <Link to='/companies'>Companies</Link>}
        {isAdmin && <Link to='/settings'>Settings</Link>}
        {canManageEmployees && <Link to='/employees'>Employees</Link>}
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
