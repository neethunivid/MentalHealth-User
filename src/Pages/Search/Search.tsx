import React, { useState } from 'react';
import { Box, Button, Divider, Grid, IconButton, TextField, Typography } from '@mui/material';
import Breadcrumb from '../../Components/Common/BreadCrumb';
import Heading from '../../Components/Common/Heading';
import Notice from '../../Components/Common/Notice';
import apiClient from '../../API/API-client';
import DateConversion from '../../Components/Common/DateConversion';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import TreeView from '../../Components/Common/TreeData';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

const Search: React.FC = () => {
    const { register, getValues } = useForm<{ roomSelection: string[] }>({
        defaultValues: {
            roomSelection: [localStorage.getItem('roomType') || 'normal'],
        },
    });

    const [remarkList, setRemarkList] = useState<any[]>([]);
    const [loadError, setLoadError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [expandedRemark, setExpandedRemark] = useState<string | null>(null);
    const [expandedRemarkData, setExpandedReamarkData] = useState<any>();
    const [loaded, SetLoaded] = useState(false)
    const [remarkdata, setRemarkTreData] = useState<any>();
    const navigate = useNavigate();


    /**
     * function to get the remarks
     */
    const getRemarkList = async () => {
        setLoadError('');
        const currentRoomTypes = getValues('roomSelection');
        const pageSize = 10;
        const pageIndex = 0;

        if (currentRoomTypes.length === 0) {
            setRemarkList([]);
            setHasSearched(true);
            setLoadError('検索する部屋を選択してください。');
            return;
        }

        try {
            const title = (document.getElementById("site-search") as HTMLInputElement)?.value || '';
            const responses = await Promise.all(currentRoomTypes.map((type) =>
                apiClient.post("api/reply/tree/list", {
                    type,
                    title,
                    page: pageIndex,
                    size: pageSize,
                }, {})
            ));
            const items: any[] = responses.flatMap((apiData) => apiData?.data?.data || []);

            setRemarkList(items);
            setHasSearched(true);
            console.log("Remark List:", items);
        } catch (error) {
            setRemarkList([]);
            setHasSearched(true);
            setLoadError(
                axios.isAxiosError(error) && error.response?.status === 403
                    ? '検索結果の閲覧権限がありません。ログイン状態をご確認ください。'
                    : '検索結果を取得できませんでした。時間をおいて再度お試しください。'
            );
            console.error("Error sending Data:", error);
        }
    };

    /**
     * to toggle the main remark to show its children
     * @param item
     * @param navigateOnExpand
     */
    const toggleExpandRemark = async (item: any, navigateOnExpand = false) => {
        if (expandedRemark === item.id) {
            setExpandedRemark(null);
            setExpandedReamarkData(item);
        } else {

            let apiData: any

            SetLoaded(false)
            setExpandedRemark(item.id);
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

    return (
        <>
            <Heading title="検索" />
            <Box
                component="main"
                id="main"
                sx={{
                    maxWidth: '1200px',
                    mx: 'auto',
                    px: { xs: 2, sm: 3 },
                    py: 2,
                    fontFamily: '"MPLUSRounded1c", "M PLUS Rounded 1c", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif !important',
                    '& *': {
                        fontFamily: '"MPLUSRounded1c", "M PLUS Rounded 1c", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif !important',
                    },
                }}
            >
                <Grid container spacing={3}>
                    <Grid item xs={12} md={8}>
                        <Breadcrumb items={[{ title: 'HOME', href: '/' }, { title: '検索' }]} />
                        <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '15px 20px', fontSize: '14px', marginTop: '10px' }}
                             sx={{
                                 display: 'flex',
                                 flexWrap: 'wrap',
                                 gap: '15px 20px',
                                 fontSize: '14px',
                                 '@media (max-width: 600px)': {
                                     flexDirection: 'column',
                                     alignItems: 'flex-start',
                                     gap: '12px',
                                 },
                             }}>
                            <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', fontSize: '14px' }}>
                                <input type="checkbox" value="normal" {...register('roomSelection')} style={{ marginRight: '6px' }} />
                                普通の部屋
                            </label>
                            <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', fontSize: '14px' }}>
                                <input type="checkbox" value="anxiety" {...register('roomSelection')} style={{ marginRight: '6px' }} />
                                不安の部屋
                            </label>
                            <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', fontSize: '14px' }}>
                                <input type="checkbox" value="blackmail" {...register('roomSelection')} style={{ marginRight: '6px' }} />
                                強迫の部屋
                            </label>
                            <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', fontSize: '14px' }}>
                                <input type="checkbox" value="other" {...register('roomSelection')} style={{ marginRight: '6px' }} />
                                うつ他の部屋
                            </label>
                            <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', fontSize: '14px' }}>
                                <input type="checkbox" value="growth" {...register('roomSelection')} style={{ marginRight: '6px' }} />
                                成長の部屋
                            </label>
                            <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', fontSize: '14px' }}>
                                <input type="checkbox" value="diary" {...register('roomSelection')} style={{ marginRight: '6px' }} />
                                日記
                            </label>
                        </Box>
                        <Box
                            component="form"
                            display="flex"
                            gap={2}
                            alignItems="flex-start"
                            sx={{ flexDirection: 'column', marginTop: 2, marginBottom: 2 }}
                        >
                            <TextField
                                id="site-search"
                                name="q"
                                type="search"
                                placeholder="検索語句を入力してください"
                                required
                                fullWidth
                                size="small"
                                sx={{ borderRadius: 1, backgroundColor: '#fff', border: '1px solid #ccc' }}
                            />
                            <input type="hidden" name="cx" value="014389080614039104141:4pezvsvcwr8" />
                            <Button type="button" onClick={getRemarkList} variant="contained" sx={{ minWidth: 96, borderRadius: 4, alignSelf: 'center' }}>
                                検索
                            </Button>
                        </Box>

                        {loadError && <Typography role="alert" color="error">{loadError}</Typography>}
                        {hasSearched && !loadError && remarkList.length === 0 && (
                            <Typography>該当する発言はありません。</Typography>
                        )}
                        {remarkList.length > 0 && <Divider className="remark-divider" />}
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
                                        <Box className="remark-count">
                                            <Typography className="remark-count-text">{item?.count}</Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                                <Divider className="remark-divider" />
                            </div>
                        ))}
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Notice />
                    </Grid>
                </Grid>
            </Box>
        </>
    );
};

export default Search;