import {Link} from 'react-router';

/**
 * Displays the sidebar navigation.
 *
 * @param {Object} props - The component props.
 * @param {string} props.title - Navigation title.
 * @param {Array} props.links - Navigation links.
 * @returns Sidebar component.
 */
function Sidebar({title, links}) {
  return (
    <aside className="w-full bg-dark text-white p-6 md:w-56">
      <h1 className="text-primary text-3xl font-bold mb-12">MoveIT</h1>

      <nav>
        <h2 className="text-gray-400 text-sm mb-4">{title}</h2>

        <ul>
          {links.map((link) => (
            <li key={link.to} className="mb-4">
              <Link to={link.to} className="hover:text-primary">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
