import { useEffect, useState } from 'react';
import { countWords } from '../words.js';

// A text box that shows how many words it holds.
export function WordCounter() {
  const [text, setText] = useState('');
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(countWords(text));
  }, [text]);

  return (
    <label>
      <textarea value={text} onChange={(event) => setText(event.target.value)} />
      <span>{count} words</span>
    </label>
  );
}
