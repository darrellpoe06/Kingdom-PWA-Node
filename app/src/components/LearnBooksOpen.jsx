import * as books from '../lib/learn-books.js';

export default function LearnBooksOpen({ children }) {
  return children(books);
}
