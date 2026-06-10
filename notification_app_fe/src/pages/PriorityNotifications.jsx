import React, { useEffect, useState } from 'react';
import { fetchPriority } from '../api';
import { List, ListItem, ListItemText, Select, MenuItem, CircularProgress } from '@mui/material';

export default function PriorityNotifications(){
  const [top, setTop] = useState(10);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ load(); }, [top]);
  async function load(){ setLoading(true); try{ setData(await fetchPriority({ top })); } catch(e){} setLoading(false); }

  if (loading) return <CircularProgress />;
  return (
    <div>
      <Select value={top} onChange={(e)=>setTop(Number(e.target.value))}>
        <MenuItem value={10}>Top 10</MenuItem>
        <MenuItem value={15}>Top 15</MenuItem>
        <MenuItem value={20}>Top 20</MenuItem>
      </Select>
      <List>
        {data?.items?.map((n)=> (
          <ListItem key={n.id} divider>
            <ListItemText primary={`${n.title || n.message} — ${n.priorityScore?.toFixed(2)}`} secondary={n.type} />
          </ListItem>
        ))}
      </List>
    </div>
  );
}
