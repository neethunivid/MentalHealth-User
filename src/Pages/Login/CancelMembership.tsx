import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../API/API-client';
import { Snackbar, Alert, AlertColor, Grid, Box, Typography } from '@mui/material';
import Navbar from './Navbar';

const CancelMembership = () => {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm();

    const [snackbarInfo, setSnackbarInfo] = useState({
        severity: "success",
        snackbaraopen: false,
        message: ""
    });
    const [SendDataFlag, setSendDataFlag] = useState(false)

    const handleSnackbarClose = () => {
        setSnackbarInfo(prevState => ({
            ...prevState,
            snackbaraopen: false
        }));
    };

    const onSubmit = async (data: any) => {
        if (data.id === undefined || data.id === "") {
            alert("まずは会員IDを入力してください");
            return;
        }
        if (data.password === undefined || data.password === "") {
            alert("パスワードを入力してください");
            return;
        }
        if (data.reason === undefined || data.reason.trim() === "") {
            alert("取り下げの理由を入力してください");
            return;
        }
        try {
            const DataRequest = {
                "username": data.id,
                "password": data.password,
                "role": "USER"
            };

            const apiData = await apiClient.post("login/authenticate", DataRequest);

            if (apiData?.data?.data === "Invalid credentials") {
                setSnackbarInfo({
                    severity: "error",
                    snackbaraopen: true,
                    message: "ログイン情報が間違っています"
                });
                return;
            }
            setSnackbarInfo({
                severity: "success",
                snackbaraopen: true,
                message: "ログイン成功"
            });
            localStorage.setItem('memberId', apiData.data.data.user.memberId);
            localStorage.setItem('memberNo', apiData.data.data.user.id);
            localStorage.setItem('memberName', apiData.data.data.user.name);
            apiClient.setToken(apiData.data.data.token);
            //navigate('/remarklist');
            const id = apiData.data.data.user.id;
            const response = await apiClient.delete(`api/members/member/${id}`, {
                data: {
                    reason: data.reason
                }
            });
            localStorage.removeItem('roomType');
            localStorage.removeItem('memberId');
            localStorage.removeItem('memberNo');
            localStorage.removeItem('memberName');
            console.log("Delete Response:", response.data);
            setSendDataFlag(true);

        } catch (error) {
            //console.error("Login Failed : ", error)
        }
    }


    return (
        <Grid container style={{ width: '100%', justifyContent: 'center', fontFamily: '"MPLUSRounded1c", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif', color: '#333333' }}>
            {(SendDataFlag === false) &&
                <Grid item xs={12} style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
                    <Box style={{ margin: 0, padding: 0, width: '100%' }}>
                        <Navbar title="体験フォーラム" />

                        {/* Sub Header */}
                        <Box style={{ backgroundColor: '#fff', color: 'white', padding: '4px 0px', fontWeight: 'bold' }}>

                        </Box>
                        <Box style={{ backgroundColor: '#6495ed', color: 'white', padding: '10px 20px', fontWeight: 'bold' }}>
                            会員資格をキャンセルする
                        </Box>
                        {/* Main Content */}
                        <Box style={{ backgroundColor: '#e6ffff', padding: '20px', width: '100%', boxSizing: 'border-box' }}>
                            <ul style={{ fontSize: "14px", lineHeight: '1.8', marginTop: 0, paddingLeft: '20px' }}>
                                <li>会員登録の解除をご希望の場合は、IDとパスワードを入力してください。</li>
                                <li>このフォームは、SSL技術（暗号化送信）で送受信されますので、個人情報の流失等がなく、安心・安全にご利用いただけます。</li>
                                <li><span style={{ color: 'red' }}>*</span>は入力必須項目です。</li>
                            </ul>

                            <hr style={{ border: 'none', borderBottom: '1px solid #ccc', margin: '20px 0' }} />

                            <form onSubmit={handleSubmit(onSubmit)}>
                                <Box style={{ marginBottom: '4px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '400' }}>
                                        ID <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    <textarea
                                        {...register('id')}
                                        rows={1}
                                        style={{
                                            backgroundColor: '#ffffe0',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                            padding: '8px',
                                            width: '100%',
                                            maxWidth: '320px',
                                            boxSizing: 'border-box',
                                            resize: 'vertical'
                                        }}
                                    />
                                </Box>

                                <hr style={{ border: 'none', borderBottom: '1px solid #ccc', margin: '10px 0' }} />

                                <Box style={{ marginBottom: '4px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '400' }}>
                                        パスワード <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    <input
                                        type="password"
                                        {...register('password')}
                                        style={{
                                            backgroundColor: '#ffffe0',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                            padding: '8px',
                                            fontSize: '14px',
                                            width: '100%',
                                            maxWidth: '320px',
                                            height: '35px',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </Box>

                                <hr style={{ border: 'none', borderBottom: '1px solid #ccc', margin: '10px 0' }} />

                                <Box style={{ marginBottom: '4px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '400' }}>
                                        取り下げの理由 <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    <textarea
                                        {...register('reason')}
                                        rows={6}
                                        style={{
                                            backgroundColor: '#ffffe0',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                            padding: '8px',
                                            width: '100%',
                                            maxWidth: '320px',
                                            boxSizing: 'border-box',
                                            resize: 'vertical'
                                        }}
                                    />
                                </Box>

                                <hr style={{ border: 'none', borderBottom: '1px solid #ccc', margin: '10px 0' }} />

                                <Box style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '20px', margin: '30px 0 20px 0' }}>
                                    <button
                                        type="submit"
                                        style={{
                                            backgroundColor: '#4682b4',
                                            color: 'white',
                                            border: 'none',
                                            padding: '10px 30px',
                                            borderRadius: '4px',
                                            fontWeight: 'bold',
                                            fontSize: '15px',
                                            cursor: 'pointer',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                            minWidth: '120px'
                                        }}
                                    >

                                        提出する
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => reset()}
                                        style={{
                                            backgroundColor: '#d3d3d3',
                                            color: '#333',
                                            border: '1px solid #999',
                                            padding: '10px 30px',
                                            borderRadius: '4px',
                                            fontWeight: 'bold',
                                            fontSize: '15px',
                                            cursor: 'pointer',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                            minWidth: '120px'
                                        }}
                                    >
                                        リセット
                                    </button>
                                </Box>
                            </form>
                        </Box>

                        {/* Footer Section */}
                        <Box style={{ backgroundColor: '#6495ed', color: 'white', padding: '10px 20px', fontWeight: 'bold' }}>
                            会員情報の修正と退会
                        </Box>
                        <Box style={{ backgroundColor: '#e6ffff', padding: '20px' }}>
                            <ul style={{ lineHeight: '1.8', margin: 0, paddingLeft: '20px' }}>
                                <li><a href="/forumlogin" style={{ color: '#0066cc', textDecoration: 'none' }}>入室（ログイン）こちらへ</a></li>
                                <li><a href="/editMemberLogin" style={{ color: '#0066cc', textDecoration: 'none' }}>会員情報の修正はこちらへ</a></li>
                            </ul>
                        </Box>


                        <Snackbar
                            open={snackbarInfo.snackbaraopen}
                            autoHideDuration={3000}
                            onClose={handleSnackbarClose}
                            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                        >
                            <Alert
                                onClose={handleSnackbarClose}
                                severity={snackbarInfo.severity as AlertColor}
                            >
                                {snackbarInfo.message}
                            </Alert>
                        </Snackbar>
                    </Box>
                </Grid>}
            {(SendDataFlag === true) &&
                <Grid sx={{ backgroundColor: "#f9f9f9", padding: 5, fontSize: 16, border: 1, borderColor: "#9f9f9f", margin: 10 }}>
                    <Typography>
                        メンバーシップは解約され、登録情報は削除されました。
                    </Typography>

                </Grid>}
        </Grid>
    );
};

export default CancelMembership;
