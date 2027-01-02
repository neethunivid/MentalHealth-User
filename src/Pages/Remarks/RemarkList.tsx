import { Box, Divider, Grid, IconButton } from "@mui/material";
import { Typography } from "@material-ui/core";
import { useEffect, useState } from "react";
import apiClient from "../../API/API-client";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Pagination from "../../Components/Common/PaginationComponent";
import TreeView from "../../Components/Common/TreeData";
import { useLocation, useNavigate } from "react-router-dom";
import DateConversion from "../../Components/Common/DateConversion";
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import RemarksLayout from "./RemarksLayout";


/**
 * display the main remark and the tree view of its children remarks
 * @returns
 */
const RemarkList = () => {
  const [remarkList, setRemarkList] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(() => {
    const openedPageNo = Number(sessionStorage.getItem('openedPageNo'));
    return Number.isInteger(openedPageNo) && openedPageNo > 0 ? openedPageNo : 1;
  });
  const [expandedRemark, setExpandedRemark] = useState<string | null>(null);
  const [remarkdata, setRemarkTreData] = useState<any>();
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedRemarkData, setExpandedReamarkData] = useState<any>();
  const [loaded, SetLoaded] = useState(false)
  const resultsPerPage = 10;
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [recentRemarkLookup, setRecentRemarkLookup] = useState<any[]>([]);

  const searchParams = new URLSearchParams(location.search);
  const activeMenuTab = searchParams.get('tab') || localStorage.getItem('activeMenuLink') || 'tree';
  const roomType = searchParams.get('room') || localStorage.getItem('roomType') || 'normal';

  const toTimestamp = (dateArray: any): number => {
    if (!Array.isArray(dateArray) || dateArray.length < 5) return 0;
    const [year, month, day, hours, minutes, seconds = 0] = dateArray;
    return new Date(year, month - 1, day, hours, minutes, seconds).getTime() || 0;
  };

  /**
   * get the remark based on the current page, roomType, and active tab (tree / recent / newarticle)
   */
  useEffect(() => {
    setCurrentPage(1);
  }, [activeMenuTab, roomType]);

  useEffect(() => {
    if (activeMenuTab === 'newarticle') {
      const selectedRoomType = searchParams.get('room') || roomType;
      navigate(`/newarticles?room=${encodeURIComponent(selectedRoomType)}`, { replace: true });
      return;
    }
    if (activeMenuTab === 'recent') {
      const isLoggedIn = Boolean(localStorage.getItem('memberNo') || localStorage.getItem('token'));
      if (!isLoggedIn) {
        window.location.href = '/forum1.html';
        return;
      }
    }
    setExpandedRemark(null);
    getRemarkList();
  }, [currentPage, roomType, activeMenuTab]);


  /**
   * function to get the remarks
   */
  const getRemarkList = async () => {
    const currentRoomType = roomType;
    const pageSize = activeMenuTab === 'recent' ? 15 : activeMenuTab === 'newarticle' ? 10 : resultsPerPage;
    const pageIndex = (activeMenuTab === 'tree' || activeMenuTab === 'recent') ? currentPage - 1 : 0;

    try {
      const endpoint = activeMenuTab === 'recent' ? "api/reply/tree/recent" : "api/reply/tree/list";
      const DataRequest = {
        type: currentRoomType,
        page: pageIndex,
        size: pageSize
      };
      const apiData = await apiClient.post(endpoint, DataRequest, {});
      if (apiData && apiData.data && apiData.data.data) {
        let items: any[] = apiData.data.data;

        if (activeMenuTab === 'recent') {
          const activeItems = items
            .filter((item) => item?.status == null || String(item.status) === '1')
            .sort((a, b) => Number(b.id) - Number(a.id));
          setRecentRemarkLookup(activeItems);
          items = activeItems;
          setRemarkList(items);
          const totalRecentCount = Number(apiData.data.count ?? items.length) || items.length;
          setCount(totalRecentCount);
          setTotalPages(Math.ceil(totalRecentCount / 15));
        } else if (activeMenuTab === 'newarticle') {
          items = items
            .filter((item) => item?.status == null || String(item.status) === '1')
            .sort((a, b) => toTimestamp(b.date) - toTimestamp(a.date))
            .slice(0, 10);
          setRemarkList(items);
          setCount(items.length);
          setTotalPages(1);
        } else {
          setRemarkList(items);
          setCount(apiData.data.count);
          setTotalPages(Math.ceil(apiData.data.count / resultsPerPage));
        }

        const openedRemark = sessionStorage.getItem('openRemarkId');
        const pageNo = sessionStorage.getItem('openedPageNo')
        if (pageNo) {
          setCurrentPage(Number(pageNo))
        }
        if (openedRemark && !isNaN(Number(openedRemark))) {
          toggleExpandRemark({ id: Number(openedRemark) })
        }
      }
    } catch (error) {
      console.error("Error sending Data:", error);
    }
  };

  /**
   * setting the current page based on page number
   * @param pageNumber
   */
  const handlePageChange = (pageNumber: any) => {
    setCurrentPage(pageNumber);
    sessionStorage.setItem('openedPageNo', String(pageNumber));
  };

  /**
   * to toggle the main remark to show its children
   * @param item
   * @param navigateOnExpand
   */
  const toggleExpandRemark = async (item: any, navigateOnExpand = false) => {
    if (!item?.id) return;
    if (expandedRemark === item.id && !navigateOnExpand) {
      setExpandedRemark(null);
      setExpandedReamarkData(item);
    } else {

      SetLoaded(false)
      setExpandedRemark(item.id);
      sessionStorage.setItem('openRemarkId', String(item.id));
      sessionStorage.setItem('openedPageNo', String(currentPage));

      if (activeMenuTab === 'recent' && navigateOnExpand) {
        let rootItem = item;
        const visited = new Set<number>();

        while (rootItem?.remarks != null && Number(rootItem.remarks) !== 0) {
          const parentId = Number(rootItem.remarks);
          if (visited.has(parentId)) break;
          visited.add(parentId);
          const parentItem = recentRemarkLookup.find((remark) => Number(remark.id) === parentId);
          if (!parentItem) break;
          rootItem = parentItem;
        }

        let childItems: any[] = [];
        try {
          const apiData = await apiClient.get(`api/reply/children/${rootItem.id}`, {});
          childItems = apiData?.data?.data ?? [];
        } catch (error) {
          console.error('Error fetching article remark tree:', error);
        }

        setExpandedReamarkData(rootItem);
        navigate('/remarktree_reply', {
          state: {
            expandedRemarkData: rootItem,
            remarkdata: childItems,
            id: rootItem.id,
            parentid: rootItem.id,
          }
        });
        return;
      }

      let apiData: any

      try {

        apiData = await apiClient.get(`api/reply/children/${item.id}`, {});
        if (apiData && apiData.data && apiData.data.data) {
          SetLoaded(true)
          setRemarkTreData(apiData.data.data);

        }
      } catch (error) {
        console.error("Error sending Data:", error);
      }

      setExpandedReamarkData(item);
      if (navigateOnExpand) {
        navigate('/remarktree_reply', { state: { expandedRemarkData: item, remarkdata: apiData.data.data, id: item.id } });
      }

    }
  };

  /**
   * handle the node click to navigate to remarktree reply
   * @param id
   */
  const handleNodeClick = async (id: number, parentItem?: any) => {
    const targetParent = parentItem || expandedRemarkData;
    if (!targetParent) return;
    try {
      const apiData = await apiClient.get(`api/reply/children/${targetParent.id}`, {});
      if (apiData && apiData.data && apiData.data.data) {
        const allItems: any[] = apiData.data.data;
        if (activeMenuTab === 'recent') {
          navigate('/remarktree_reply', {
            state: { expandedRemarkData: targetParent, remarkdata: allItems, id: id, parentid: targetParent.id }
          });
          return;
        }
        const clickedNode = allItems.find((item) => item.id === id);

        if (clickedNode) {
          const descendantIds = new Set<number>([id]);
          let added = true;
          while (added) {
            added = false;
            for (const item of allItems) {
              if (descendantIds.has(item.remarks) && !descendantIds.has(item.id)) {
                descendantIds.add(item.id);
                added = true;
              }
            }
          }
          const subtreeItems = allItems.filter((item) => item.id !== id && descendantIds.has(item.id));
          navigate('/remarktree_reply', {
            state: { expandedRemarkData: clickedNode, remarkdata: subtreeItems, id: id }
          });
        } else {
          navigate('/remarktree_reply', {
            state: { expandedRemarkData: targetParent, remarkdata: allItems, id: id, parentid: targetParent.id }
          });
        }
      }
    } catch (error) {
      console.error("Error fetching remark data:", error);
    }
  };

  /**
   * to check whether the remark is within 48 hours
   * @param dateArray
   * @returns
   */
  const isWithin48Hours = (dateArray: any) => {
    if (!dateArray || !Array.isArray(dateArray) || dateArray.length < 5 || dateArray.length > 6) {
      return false;
    }

    const [year, month, day, hours, minutes, seconds = 0] = dateArray;
    const date = new Date(year, month - 1, day, hours, minutes, seconds);

    if (isNaN(date.getTime())) {
      return false;
    }

    const now = new Date();
    const fortyEightHoursAgo = new Date();
    fortyEightHoursAgo.setHours(now.getHours() - 48);

    return date >= fortyEightHoursAgo && date <= now;
  };

  const hasRecentActivity = (item: any): boolean => {
    if (isWithin48Hours(item?.date)) return true;
    if (isWithin48Hours(item?.latestReplyDate)) return true;
    const loadedChildren = expandedRemark === item?.id ? remarkdata : null;
    if (Array.isArray(loadedChildren) && loadedChildren.some((child: any) => isWithin48Hours(child?.date))) {
      return true;
    }
    return false;
  };

  const roomThemeClass = `bbs-theme bbs-theme--${roomType}`;

  return (
    <RemarksLayout>
      <Grid className="remark-main-container">
        <Grid className={roomThemeClass}>
          <h3>発言</h3>
        </Grid>
        <Grid className="remark-border">
          <Grid className="remark_container">

            <Grid className="info">
              <Grid className="info-container">
                <Typography>{`• `}</Typography>
                <Typography className="info-text">48時間以内の記事は</Typography>
                <Typography className="info-text-red">new!</Typography><Typography className="info-text info-text-continuation">で表示されます。</Typography>
              </Grid>
              <Grid className="info-container">
                <Typography>{`• `}</Typography>
                <Typography className="info-text">右窓枠の数字はフォロー返信数を表示。数字が</Typography>
                <Typography className="info-text-red">赤文字 </Typography><Typography className="info-text">の場合は、新着返信があります。</Typography>
              </Grid>
            </Grid>
            <Divider className="remark-divider" />
            {remarkList && remarkList.map((item: any, index: number) => (
              <div key={index}>
                <Grid container xs={12} className="sub-container" alignItems="flex-start" justifyContent="space-between">
                  <Grid item xs={9} sm={10} className="left-side" style={{ minWidth: 0 }}>
                    <Typography className="staricon">{`★`}</Typography>
                    <Typography className="titles" onClick={() => toggleExpandRemark(item, true)}>{item?.title}</Typography>
                    <Typography className="membername">{`By ${item.memberId}`}</Typography>
                    <Typography className="date">{DateConversion(item?.date)}</Typography>
                    <Typography className="remark-no">{item?.remarkNo}</Typography>
                    {isWithin48Hours(item?.date) && <Typography className="info-text-red">new!</Typography>}
                  </Grid>
                  <Grid item xs={3} sm={2} className="remark-right">
                    {activeMenuTab === 'recent' ? (
                      <IconButton className="remark-icon-container" onClick={() => toggleExpandRemark(item, true)}>
                        <KeyboardArrowRightIcon className="remark-icon" />
                      </IconButton>
                    ) : (
                      <>
                        <Box className="remark-count">
                          <Typography
                            className="remark-count-text"
                            style={hasRecentActivity(item) ? { color: 'red', fontWeight: 'bold' } : undefined}
                          >
                            {item?.count}
                          </Typography>
                        </Box>
                        {item?.count > 0 ? (
                          <IconButton className="remark-icon-container" onClick={() => toggleExpandRemark(item)} aria-expanded={expandedRemark === item.id} aria-label={expandedRemark === item.id ? '返信を閉じる' : '返信を表示'}>
                            {expandedRemark === item.id ? (
                              <KeyboardArrowRightIcon className="remark-icon" />
                            ) : (
                              <KeyboardArrowDownIcon className="remark-icon" />
                            )}
                          </IconButton>
                        ) : (
                          <IconButton className="remark-icon-container" onClick={() => toggleExpandRemark(item, true)}>
                            <KeyboardArrowRightIcon className="remark-icon" />
                          </IconButton>
                        )}
                      </>
                    )}
                  </Grid>
                </Grid>
                  { activeMenuTab !== 'recent' && expandedRemark === item.id && Array.isArray(remarkdata) && remarkdata.length > 0 && item.id && loaded && (
                    <Grid container>
                      <Box>
                        <TreeView value={remarkdata} id={item.id} onNodeClick={handleNodeClick} />
                      </Box>
                    </Grid>
                  )}
                <Divider className="remark-divider" />
              </div>
            ))}
            {((activeMenuTab === 'tree' && count > resultsPerPage) || (activeMenuTab === 'recent' && count > 15)) && (
              <Grid className="pagination-container">
                <Typography className="page-info">[直接移動] </Typography>
                <Grid className="page-buttons-container"></Grid>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </Grid>
            )}

          </Grid>
        </Grid>
      </Grid>
    </RemarksLayout>
  );
};

export default RemarkList;


