import { Link } from 'react-router-dom';


export function RowComponent({
    index,
    names,
    style
}) {
    const item = names[index];
    return (
        <div key={item.id}>
            <Link to={'/items/' + item.id}>{item.name}</Link>
        </div>
    );
}