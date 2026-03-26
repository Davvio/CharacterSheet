import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/store';
import Dashboard from '../components/dashboard/Dashboard';

export default function CharacterPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const characters = useAppStore((s) => s.characters);
  const setActiveCharacter = useAppStore((s) => s.setActiveCharacter);

  useEffect(() => {
    if (id && characters[id]) {
      setActiveCharacter(id);
    } else if (id && !characters[id]) {
      navigate('/');
    }
  }, [id, characters, setActiveCharacter, navigate]);

  if (!id || !characters[id]) return null;
  return <Dashboard />;
}
