## Router
```jsx
import { Router, Route, Link, useNavigate, useParams, useLocation } from 'mokira/router';

const Home = () => <Link to="/quiz/7">Start</Link>;
function Quiz() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return <button onClick={() => navigate('/')}>Quiz {id} at {pathname}</button>;
}
const NotFound = () => <p>Not found</p>;

<Router>
  <Route path="/" component={Home} />
  <Route path="/quiz/:id" component={Quiz} />
  <Route path="*" component={NotFound} />
</Router>
```
The first match wins, so put `*` last. `Route` must be a direct child of `Router`. Your host must serve `index.html` for unknown paths.

