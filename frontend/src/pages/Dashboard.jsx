import { useEffect, useState } from 'react';
import api from '../services/api';
export default function Dashboard() {
  const [courses, setCourses] = useState([]);
  useEffect(() => { api.get('/courses').then(res => setCourses(res.data)); }, []);
  return (<div><h1>Courses</h1>{courses.map(c => <div key={c.id}>{c.title}</div>)}</div>);
}
