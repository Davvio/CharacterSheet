import { Card, CardContent, CardHeader, IconButton, Collapse } from '@mui/material';
import { OpenInNew as DetachIcon, ExpandMore as ExpandIcon } from '@mui/icons-material';
import type { ReactNode } from 'react';
import { useState } from 'react';

interface DashboardCardProps {
  title: string;
  sectionId: string;
  summary: ReactNode;
  detail: ReactNode;
  isDesktop: boolean;
  onDetach?: (sectionId: string) => void;
}

export default function DashboardCard({ title, sectionId, summary, detail, isDesktop, onDetach }: DashboardCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card>
      <CardHeader
        title={title}
        titleTypographyProps={{ variant: 'subtitle1', fontWeight: 600 }}
        action={
          <div>
            {isDesktop && onDetach && (
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); onDetach(sectionId); }} title="Open as floating panel">
                <DetachIcon fontSize="small" />
              </IconButton>
            )}
            <IconButton
              size="small"
              onClick={() => setExpanded(!expanded)}
              sx={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
            >
              <ExpandIcon />
            </IconButton>
          </div>
        }
        sx={{ cursor: 'pointer', pb: expanded ? 0 : undefined }}
        onClick={() => setExpanded(!expanded)}
      />
      {!expanded && <CardContent sx={{ pt: 0 }}>{summary}</CardContent>}
      <Collapse in={expanded}>
        <CardContent>{detail}</CardContent>
      </Collapse>
    </Card>
  );
}
