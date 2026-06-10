import React, { useEffect, useState } from 'react';
import { fetchNotifications } from '../api';
import { List, ListItem, ListItemText, Chip, Select, MenuItem, Pagination, CircularProgress, Alert } from '@mui/material';

export default function AllNotifications(){
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(()=>{ load(); }, [page, type]);

  async function load(){
    setLoading(true); setError(null);
    try{
      const res = await fetchNotifications({ page, limit: 10, type: type || undefined });
      setData(res);
    } catch (e){ setError(e.message); }
    setLoading(false);
  }

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <div>
      <Select value={type} onChange={(e)=>{ setType(e.target.value); setPage(1); }} displayEmpty>
        <MenuItem value="">All types</MenuItem>
        <MenuItem value="placement">Placement</MenuItem>
        <MenuItem value="result">Result</MenuItem>
        <MenuItem value="event">Event</MenuItem>
      </Select>
      <List>
        {data?.items?.map((n)=> (
          <ListItem key={n.id} divider>
            <ListItemText primary={n.title || n.message} secondary={new Date(n.createdAt).toLocaleString()} />
            {n.isRead ? <Chip label="Viewed" /> : <Chip color="primary" label="New" />}
          </ListItem>
        ))}
      </List>
      <Pagination count={Math.max(1, Math.ceil((data?.total||0)/10))} page={page} onChange={(e,v)=>setPage(v)} />
    </div>
  );
}
