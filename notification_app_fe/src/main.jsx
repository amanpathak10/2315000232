import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import AllNotifications from './pages/AllNotifications';
import PriorityNotifications from './pages/PriorityNotifications';
import { Container, AppBar, Toolbar, Button } from '@mui/material';

function App(){
  return (
    <BrowserRouter>
      <AppBar position="static">
        <Toolbar>
          <Button color="inherit" component={Link} to="/">All</Button>
          <Button color="inherit" component={Link} to="/priority">Priority</Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 2 }}>
        <Routes>
          <Route path="/" element={<AllNotifications/>} />
          <Route path="/priority" element={<PriorityNotifications/>} />
        </Routes>
      </Container>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);
