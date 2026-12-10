import React, { useEffect, useState } from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { useLocation } from 'react-router-dom';
import RemarksLayout from './RemarksLayout';

interface AdviceRoomConfig {
  title: string;
  htmlFile?: string;
  themeKey: string;
}

const ADVICE_ROOM_CONFIG: Record<string, AdviceRoomConfig> = {
  normal: {
    title: '今月のドクターアドバイス（普通）',
    htmlFile: '/advice1.html',
    themeKey: 'normal',
  },
  anxiety: {
    title: '今月のドクターアドバイス（不安）',
    htmlFile: '/advice2.html',
    themeKey: 'anxiety',
  },
  blackmail: {
    title: '今月のドクターアドバイス（強迫）',
    htmlFile: '/advice3.html',
    themeKey: 'blackmail',
  },
  other: {
    title: '今月のドクターアドバイス（その他）',
    htmlFile: '/advice4.html',
    themeKey: 'other',
  },
  growingup: {
    title: '今月のドクターアドバイス（成長）',
    themeKey: 'growingup',
  },
  growth: {
    title: '今月のドクターアドバイス（成長）',
    themeKey: 'growingup',
  },
  diary: {
    title: '今月のドクターアドバイス（日記）',
    themeKey: 'diary',
  },
};

/**
 * Advice page displaying RemarksLayout (with RemarkListSubHeader) and room-specific doctor advice HTML content.
 */
const Advice: React.FC = () => {
  const location = useLocation();
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const searchParams = new URLSearchParams(location.search);
  const roomType =
    searchParams.get('room') || localStorage.getItem('roomType') || 'normal';

  const config = ADVICE_ROOM_CONFIG[roomType] || ADVICE_ROOM_CONFIG.normal;
  const roomThemeClass = `bbs-theme bbs-theme--${config.themeKey}`;

  useEffect(() => {
    if (!config.htmlFile) {
      setHtmlContent('');
      setLoading(false);
      return;
    }

    let isCancelled = false;
    setLoading(true);

    fetch(config.htmlFile)
      .then((res) => res.text())
      .then((text) => {
        if (isCancelled) return;
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, 'text/html');
        const mainSection = doc.querySelector('section.main-content');
        setHtmlContent(mainSection ? mainSection.innerHTML : text);
      })
      .catch((err) => {
        console.error('Failed to load advice HTML:', err);
        if (!isCancelled) {
          setHtmlContent('');
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [config.htmlFile]);

  return (
    <RemarksLayout>
      <Grid className="remark-main-container">
        <Grid className={roomThemeClass}>
          <h3>{config.title}</h3>
        </Grid>
        <Grid className="remark-border">
          <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
            {!config.htmlFile ? (
              <Typography sx={{ py: 3, textAlign: 'center', fontSize: '14px' }}>
                この部屋のコメントはありません
              </Typography>
            ) : loading ? (
              <Typography sx={{ py: 3, textAlign: 'center', fontSize: '14px' }}>
                読み込み中...
              </Typography>
            ) : (
              <Box
                className="main-content"
                sx={{
                  width: '100%',
                  maxWidth: '100%',
                  fontSize: '14px',
                  lineHeight: 1.8,
                  color: '#333',
                  '& .yellow-title': {
                    backgroundColor: '#fff8dc',
                    borderLeft: '4px solid #e6c200',
                    px: 1.5,
                    py: 1,
                    mb: 2,
                  },
                  '& .yellow-title h2': {
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 700,
                  },
                  '& .gray-under': {
                    borderBottom: '2px solid #ccc',
                    pb: 0.5,
                    mt: 2.5,
                    mb: 1.5,
                  },
                  '& .gray-under h3': {
                    margin: 0,
                    fontSize: '15px',
                    fontWeight: 700,
                  },
                  '& .main-text p': {
                    margin: '0 0 8px 0',
                  },
                  '& .box-space': {
                    height: '10px',
                  },
                }}
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            )}
          </Box>
        </Grid>
      </Grid>
    </RemarksLayout>
  );
};

export default Advice;