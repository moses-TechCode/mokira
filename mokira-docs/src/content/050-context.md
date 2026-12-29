## Context
Share values without passing props down.
```jsx
import { createContext, useContext } from 'mokira';
const Theme = createContext('light');

const Label = () => <p>{useContext(Theme)}</p>;
<Theme.Provider value="dark"><Label /></Theme.Provider>
```

