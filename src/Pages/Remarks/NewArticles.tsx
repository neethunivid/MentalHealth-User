import React, { useEffect, useState } from 'react';
import { Grid, Typography } from '@mui/material';
import manimage from '../../../src/assets/men-pict.gif';
import { useLocation } from 'react-router-dom';
import RemarkInfoReplyCard from './RemarkInfoReplyCard';
import PreviewComponent from './RemarkReplyPreview';
import RemarksLayout from './RemarksLayout';
import apiClient from '../../API/API-client';

/**
 * Separate page to display the latest 10 active remarks for the selected room type (新記事)
 */
function NewArticles() {
  const location = useLocation();
  const [expandedReplyContainer, setExpandedReplyContainer] = useState<string | null>(null);
  const [expandedDiaryContainer, setExpandedDiaryContainer] = useState<string | null>(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [textareaValue, setTextAreaValue] = useState<any>(null);
  const [selectedRemarkReply, setSelectedRemarkReply] = useState<any>(null);
  const [remarktitle, setRemarkTitle] = useState<any>(null);
  const [latestRemarks, setLatestRemarks] = useState<any[]>([]);

  const roomType = localStorage.getItem('roomType') || 'normal';

  const toTimestamp = (dateArray: any): number => {
    if (!Array.isArray(dateArray) || dateArray.length < 5) return 0;
    const [year, month, day, hours, minutes, seconds = 0] = dateArray;
    return new Date(year, month - 1, day, hours, minutes, seconds).getTime() || 0;
  };

  useEffect(() => {
    const fetchLatestRemarks = async () => {
      try {
        const apiData = await apiClient.post(
          'api/reply/tree/list',
          {
            type: roomType,
            page: 0,
            size: 10,
          },
          {}
        );
        if (apiData && apiData.data && apiData.data.data) {
          const items: any[] = apiData.data.data
            .filter((item: any) => item?.status == null || String(item.status) === '1')
            .sort((a: any, b: any) => toTimestamp(b.date) - toTimestamp(a.date))
            .slice(0, 10);
          setLatestRemarks(items);
        } else {
          setLatestRemarks([]);
        }
      } catch (error) {
        console.error('Error fetching latest remarks:', error);
      }
    };
    fetchLatestRemarks();
  }, [roomType, location.search]);

  const handlePreviewClick = (data: any, id: any, remarkTitle: any) => {
    setPreviewData(data);
    setRemarkTitle(remarkTitle);
    setTextAreaValue(data.textarea);
    setIsPreviewVisible(true);
    setSelectedRemarkReply(id);
  };

  const handleReturnClick = () => {
    setIsPreviewVisible(false);
    setPreviewData(null);
  };

  const handleToggleReplyContainer = (remarkNo: any) => {
    const idStr = String(remarkNo);
    setExpandedDiaryContainer(null);
    setExpandedReplyContainer((prev) => (prev === idStr ? null : idStr));
  };

  const handleToggleAddDiarycard = (remarkNo: any) => {
    const idStr = String(remarkNo);
    setExpandedReplyContainer(null);
    setExpandedDiaryContainer((prev) => (prev === idStr ? null : idStr));
  };

  return (
    <RemarksLayout>
      <Grid className="container-remarkdetails">
        {isPreviewVisible && previewData ? (
          <PreviewComponent
            onReturnClick={handleReturnClick}
            data={previewData}
            remarktitle={remarktitle}
            selectedRemarkReply={selectedRemarkReply}
            type={
              previewData?.type ||
              latestRemarks.find((r) => r.id === selectedRemarkReply)?.type
            }
          />
        ) : (
          <>
            <Grid className="heading-container">
              <Typography className="heading">発言</Typography>
            </Grid>
            <Grid container spacing={2}>
              {latestRemarks.map((item: any) => (
                <Grid item key={item.id} xs={12}>
                  <RemarkInfoReplyCard
                    key={item.id}
                    image={
                      item.memberIcon != null && item.memberIcon !== ''
                        ? item.memberIcon
                        : manimage
                    }
                    name={item.memberName}
                    remarkTitle={item.title}
                    remarkText={item.text}
                    date={item.date}
                    remarkNo={item.remarkNo}
                    depth={item.depth || `Re-${item.count ?? 0}`}
                    isReplyContainerOpen={expandedReplyContainer === String(item.id)}
                    onToggle={() => handleToggleReplyContainer(item.id)}
                    isAddDiaryContainerOpen={expandedDiaryContainer === String(item.id)}
                    onToggleAddDiary={() => handleToggleAddDiarycard(item.id)}
                    onPreviewClick={handlePreviewClick}
                    textareaValue={
                      selectedRemarkReply && item.id === selectedRemarkReply
                        ? textareaValue
                        : ''
                    }
                    id={item.id}
                    parentId={item.remarks}
                    type={item.type}
                  />
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Grid>
    </RemarksLayout>
  );
}

export default NewArticles;

