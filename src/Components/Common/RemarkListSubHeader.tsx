import React, { useEffect, useState } from 'react';
import './RemarkListSubHeader.scss';
import { useLocation, useNavigate } from 'react-router-dom';

type MenuLinkType = 'tree' | 'recent' | 'newarticle' | 'diary' | 'advice';
type RoomType = 'normal' | 'anxiety' | 'blackmail' | 'other' | 'growingup' | 'growth' | 'diary';

const menuLinks: { key: MenuLinkType; label: string; href: string }[] = [
    { key: 'tree', label: 'ツリー', href: '/remarklist' },
    { key: 'recent', label: '新着順', href: '/remarklist' },
    { key: 'newarticle', label: '新記事', href: '/newarticles' },
    { key: 'diary', label: '日記', href: '/diary' },
    { key: 'advice', label: 'Advice', href: '/advice' },
];

const RemarkListSubHeader = () => {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [activeMenuIndex, setActiveMenuIndex] = useState<number>(() => {
        const savedMenuKey = localStorage.getItem('activeMenuLink');
        const savedIndex = menuLinks.findIndex((link) => link.key === savedMenuKey);
        return savedIndex >= 0 ? savedIndex : 0;
    });
    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(
        () => localStorage.getItem('isRemarkMenuOpen') === 'true'
    );
    const navigate = useNavigate();
    const location = useLocation();

    const indexMap: Record<RoomType, number> = {
        normal: 1,
        anxiety: 2,
        blackmail: 3,
        other: 4,
        growingup: 5,
        growth: 5,
        diary: 6,
    };

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const roomParam = searchParams.get('room');
        const roomFromUrl = roomParam && Object.prototype.hasOwnProperty.call(indexMap, roomParam)
            ? roomParam as RoomType
            : null;
        const savedRoom = (localStorage.getItem('roomType') as RoomType) || 'normal';
        if (!localStorage.getItem('roomType')) {
            localStorage.setItem('roomType', 'normal');
        }
        const selectedRoom = roomFromUrl ?? savedRoom;
        setActiveIndex(indexMap[selectedRoom] ?? indexMap.normal);
        if (roomFromUrl) {
            localStorage.setItem('roomType', roomFromUrl);
        }

        const tabParam = searchParams.get('tab') as MenuLinkType | null;
        if (tabParam) {
            const tabIdx = menuLinks.findIndex((link) => link.key === tabParam);
            if (tabIdx >= 0) {
                setActiveMenuIndex(tabIdx);
                localStorage.setItem('activeMenuLink', tabParam);
            }
        } else if (location.pathname === '/diary') {
            const diaryIdx = menuLinks.findIndex((link) => link.key === 'diary');
            setActiveMenuIndex(diaryIdx >= 0 ? diaryIdx : 3);
            localStorage.setItem('activeMenuLink', 'diary');
        } else if (location.pathname === '/advice') {
            const adviceIdx = menuLinks.findIndex((link) => link.key === 'advice');
            setActiveMenuIndex(adviceIdx >= 0 ? adviceIdx : 4);
            localStorage.setItem('activeMenuLink', 'advice');
        } else if (location.pathname === '/remarklist') {
            setActiveMenuIndex(0);
            localStorage.setItem('activeMenuLink', 'tree');
        }
    }, [location.pathname, location.search]);

    const handleRoomTypeClick = (roomType: RoomType) => {
        console.log("clicked", roomType);
        const index = indexMap[roomType]; // Get index based on room type
        localStorage.setItem('roomType', roomType); // Store room type in local storage
        sessionStorage.removeItem('openRemarkId');
        sessionStorage.removeItem('openedPageNo');
        setActiveIndex(index);
        //setIsMenuOpen(false); // Hide the menu sub-row after selection
        const activeKey = menuLinks[activeMenuIndex]?.key;
        if (activeKey === 'newarticle') {
            navigate(`/newarticles?room=${roomType}`);
        } else if (activeKey === 'advice') {
            navigate(`/advice?room=${roomType}`);
        } else if (activeKey === 'recent' || activeKey === 'tree') {
            navigate(`/remarklist?tab=${activeKey}&room=${roomType}`);
        } else {
            localStorage.setItem('activeMenuLink', 'tree');
            setActiveMenuIndex(0);
            navigate(`/remarklist?tab=tree&room=${roomType}`);
        }
    };

    const handleMenuLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, index: number, href: string) => {
        e.preventDefault();
        const selectedKey = menuLinks[index].key;
        setActiveMenuIndex(index);
        localStorage.setItem('activeMenuLink', selectedKey);
        if (selectedKey === 'diary') {
            localStorage.setItem('roomType', 'diary');
            setActiveIndex(indexMap.diary);
        }
        if (href === '/remarklist') {
            navigate(`/remarklist?tab=${selectedKey}`);
        } else if (href.startsWith('/') && !href.endsWith('.html')) {
            navigate(href);
        } else if (href !== '#') {
            // Use window.location for external/static .html pages (not React routes)
            window.location.href = href;
        }
    };

    const handleMenuToggle = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        setIsMenuOpen((prev) => {
            const next = !prev;
            localStorage.setItem('isRemarkMenuOpen', String(next));
            return next;
        });
    };

    return (

        <nav id="global-nav" className="remark_nav">
            <ul id="menu-shimin-pc" className="menu">
                <li className="subheader menu_items">
                    <a href="/search">
                        <strong className="subheader_items">検索</strong>
                    </a>
                </li>
                <li className="subheader menu_items">
                    <a href="/newremark">
                        <strong className="subheader_items">新規発言</strong>
                    </a>
                </li>
                <li className="subheader menu_items">
                    <a href="#" onClick={handleMenuToggle}>
                        <strong className="subheader_items">MENU</strong>
                    </a>
                </li>
            </ul>

            {/* Shown only when MENU is clicked */}
            {isMenuOpen && (
                <ul id="menu-sub-pc" className="menu menu-sub-pc-list">
                    {menuLinks.map((link, idx) => (
                        <li
                            key={link.key}
                            className={`menu-sub-item menu_items ${activeMenuIndex === idx ? 'active-menu' : ''}`}
                        >
                            <a href={link.href} onClick={(e) => handleMenuLinkClick(e, idx, link.href)}>
                                <strong className="room_items">{link.label}</strong>
                            </a>
                        </li>
                    ))}
                </ul>
            )}

            <ul id="menu-shimin-pc" className="menu">
                <li className={`room menu_items ${activeIndex === 1 ? "active" : ""}`}>
                    <a href='/remarklist' onClick={(e) => { e.preventDefault(); handleRoomTypeClick("normal"); }}>
                        <strong className="room_items">普通</strong>
                    </a>
                </li>
                <li className={`room menu_items ${activeIndex === 2 ? "active-room2" : ""}`}>
                    <a href='/remarklist' onClick={(e) => { e.preventDefault(); handleRoomTypeClick("anxiety"); }}>
                        <strong className="room_items">不安</strong>
                    </a>
                </li>
                <li className={`room menu_items ${activeIndex === 3 ? "active-room3" : ""}`}>
                    <a href='/remarklist' onClick={(e) => { e.preventDefault(); handleRoomTypeClick("blackmail"); }}>
                        <strong className="room_items">強迫</strong>
                    </a>
                </li>
                <li className={`room menu_items ${activeIndex === 4 ? "active-room4" : ""}`}>
                    <a href='/remarklist' onClick={(e) => { e.preventDefault(); handleRoomTypeClick("other"); }}>
                        <strong className="room_items">うつ他</strong>
                    </a>
                </li>
                <li className={`room menu_items ${activeIndex === 5 ? "active-room5" : ""}`}>
                    <a href='/remarklist' onClick={(e) => { e.preventDefault(); handleRoomTypeClick("growingup"); }}>
                        <strong className="room_items">成長</strong>
                    </a>
                </li>
            </ul>
        </nav>
    );
};

export default RemarkListSubHeader;
