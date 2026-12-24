import React, { useEffect, useState } from 'react';
import { Box, Divider, Grid, Link, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import PreviewComponent from './RemarkReplyPreview';
import RemarksLayout from './RemarksLayout';
import apiClient from '../../API/API-client';
import DateConversion from '../../Components/Common/DateConversion';
import RemarkInfoReplyCard from './RemarkInfoReplyCard';
import manimage from '../../../src/assets/men-pict.gif';

interface RelatedNode {
  item: any;
  children: RelatedNode[];
}

/**
 * Separate page to display the latest 10 active remarks for the selected room type (新記事)
 * with 発言者ID, 発言日, タイトル, 関連記事 (thread tree), and 発言内容.
 */
function NewArticles() {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedReplyContainer, setExpandedReplyContainer] = useState<string | null>(null);
  const [expandedDiaryContainer, setExpandedDiaryContainer] = useState<string | null>(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [textareaValue, setTextAreaValue] = useState<any>(null);
  const [replyTitleValue, setReplyTitleValue] = useState<string | null>(null);
  const [selectedRemarkReply, setSelectedRemarkReply] = useState<any>(null);
  const [remarktitle, setRemarkTitle] = useState<any>(null);
  const [latestRemarks, setLatestRemarks] = useState<any[]>([]);
  const [relatedByRemarkId, setRelatedByRemarkId] = useState<Record<number, any[]>>({});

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
          'api/reply/tree/recent',
          {
            type: roomType,
            page: 0,
            size: 10,
          },
          {}
        );

        const rawItems: any[] = apiData?.data?.data ?? [];
        const items = rawItems
          .filter((item: any) => item?.status == null || String(item.status) === '1')
          .sort((a: any, b: any) => toTimestamp(b.date) - toTimestamp(a.date))
          .slice(0, 10);

        setLatestRemarks(items);

        // Fetch related thread items (関連記事) for each remark
        const threadResponses = await Promise.allSettled(
          items.map((item: any) => {
            const rootId = item.remarks && item.remarks !== 0 ? item.remarks : item.id;
            return apiClient.get(`api/reply/children/${rootId}`, {});
          })
        );

        const relatedMap: Record<number, any[]> = {};
        items.forEach((item: any, idx: number) => {
          const res = threadResponses[idx];
          if (res.status === 'fulfilled' && Array.isArray(res.value?.data?.data)) {
            relatedMap[item.id] = res.value.data.data;
          } else {
            relatedMap[item.id] = [];
          }
        });
        setRelatedByRemarkId(relatedMap);
      } catch (error) {
        console.error('Error fetching latest remarks:', error);
      }
    };

    fetchLatestRemarks();
  }, [roomType, location.search]);

  const buildRelatedTree = (rootItem: any, threadItems: any[]): RelatedNode[] => {
    const allItemsMap = new Map<number, any>();
    if (rootItem?.id != null) {
      allItemsMap.set(rootItem.id, rootItem);
    }
    threadItems.forEach((entry) => {
      if (entry?.id != null && !allItemsMap.has(entry.id)) {
        allItemsMap.set(entry.id, entry);
      }
    });

    const allItems = Array.from(allItemsMap.values());
    const nodeMap: Record<number, RelatedNode> = {};
    allItems.forEach((entry) => {
      nodeMap[entry.id] = { item: entry, children: [] };
    });

    const roots: RelatedNode[] = [];
    allItems.forEach((entry) => {
      const parentId = entry.remarks;
      if (parentId && parentId !== entry.id && nodeMap[parentId]) {
        nodeMap[parentId].children.push(nodeMap[entry.id]);
      } else {
        roots.push(nodeMap[entry.id]);
      }
    });

    return roots;
  };

  const handleRelatedClick = (
    e: React.MouseEvent,
    clickedItem: any,
    rootItem: any,
    threadItems: any[]
  ) => {
    e.preventDefault();
    const targetRoot =
      threadItems.find((t) => t.id === (rootItem.remarks || rootItem.id)) || rootItem;
    navigate('/remarktree_reply', {
      state: {
        expandedRemarkData: targetRoot,
        remarkdata: threadItems,
        id: clickedItem.id,
        ...(clickedItem.id !== targetRoot.id ? { parentid: targetRoot.id } : {}),
      },
    });
  };

  const renderRelatedNodes = (
    nodes: RelatedNode[],
    rootItem: any,
    threadItems: any[],
    level = 0
  ): JSX.Element[] =>
    nodes.map((node) => {
      const entry = node.item;
      const isRoot = level === 0;
      const authorLabel = entry.memberId ?? entry.memberid ?? entry.memberName ?? '';
      return (
        <Box key={entry.id} sx={{ pl: { xs: level * 1.25, sm: level * 2.5 }, mt: 0.5 }}>
          <Typography variant="body2" sx={{ fontSize: '13px', lineHeight: 1.6, wordBreak: 'break-word' }}>
            <Link
              href="/remarktree_reply"
              onClick={(e) => handleRelatedClick(e, entry, rootItem, threadItems)}
              underline="hover"
              sx={{ cursor: 'pointer', fontWeight: isRoot ? 600 : 400 }}
            >
              {isRoot ? `★${entry.title}` : entry.title}
            </Link>{' '}
            <span>
              By {authorLabel ? `${authorLabel} ` : ''}
              {DateConversion(entry.date)}
            </span>
          </Typography>
          {node.children.length > 0 &&
            renderRelatedNodes(node.children, rootItem, threadItems, level + 1)}
        </Box>
      );
    });

  const handlePreviewClick = (data: any, id: any, remarkTitle: any) => {
    setPreviewData(data);
    setRemarkTitle(remarkTitle);
    setReplyTitleValue(data.textField);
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
            <Grid container spacing={2} className="new-articles-list" sx={{ p: { xs: 1, sm: 1.5 } }}>
              {latestRemarks.map((item: any) => {
                const threadItems = relatedByRemarkId[item.id] || [];
                const relatedTree = buildRelatedTree(item, threadItems);

                return (
                  <Grid item key={item.id} xs={12}>
                    <Box sx={{ border: '1px solid #e0e0e0', p: { xs: 1, sm: 1.25 }, mb: 1 }}>
                      <Grid className="content-card">
                        <Grid className="row-left">
                          <Typography className="member-label">発言者ID</Typography>
                        </Grid>
                        <Grid className="textbox-right">
                          <Typography className="remark-text">
                            {item.memberId ?? item.memberid ?? item.memberName}
                          </Typography>
                        </Grid>
                      </Grid>
                      <Divider className="remark-divider" />

                      <Grid className="content-card">
                        <Grid className="row-left">
                          <Typography className="member-label">発言日</Typography>
                        </Grid>
                        <Grid className="textbox-right">
                          <Typography className="remark-text">
                            {`${DateConversion(item.date)} ${item.remarkNo || ''}`}
                          </Typography>
                        </Grid>
                      </Grid>
                      <Divider className="remark-divider" />

                      <Grid className="content-card">
                        <Grid className="row-left">
                          <Typography className="member-label">タイトル</Typography>
                        </Grid>
                        <Grid className="textbox-right">
                          <Typography className="remark-text">{item.title}</Typography>
                        </Grid>
                      </Grid>
                      <Divider className="remark-divider" />

                      <Grid className="content-card">
                        <Grid className="row-left">
                          <Typography className="member-label">関連記事</Typography>
                        </Grid>
                        <Grid className="textbox-right">
                          {renderRelatedNodes(relatedTree, item, threadItems)}
                        </Grid>
                      </Grid>
                      <Divider className="remark-divider" />

                      <Grid className="content-card">
                        <Grid className="row-left">
                          <Typography className="member-label">発言内容</Typography>
                        </Grid>
                        <Grid className="textbox-right">
                          <Typography className="remark-text" sx={{ whiteSpace: 'pre-wrap' }}>
                            {item.text}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>

                    {(expandedReplyContainer === String(item.id) ||
                      expandedDiaryContainer === String(item.id)) && (
                        <RemarkInfoReplyCard
                          key={`reply-${item.id}`}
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
                          replyTitleValue={
                            selectedRemarkReply === item.id ? replyTitleValue : null
                          }
                          textareaValue={
                            selectedRemarkReply && item.id === selectedRemarkReply
                              ? textareaValue
                              : ''
                          }
                          id={item.id}
                          parentId={item.remarks}
                          type={item.type}
                          memberId={item.memberId ?? item.memberid}
                        />
                      )}

                    <Grid className="btn-container">
                      {Number(item.type) === 6 && (
                        <button
                          className="followbtn"
                          onClick={() => handleToggleAddDiarycard(item.id)}
                        >
                          日記を追加
                        </button>
                      )}
                      <button
                        className="followbtn"
                        onClick={() => handleToggleReplyContainer(item.id)}
                      >
                        フォロー発言
                      </button>
                    </Grid>
                  </Grid>
                );
              })}
            </Grid>
          </>
        )}
      </Grid>
    </RemarksLayout>
  );
}

export default NewArticles;
