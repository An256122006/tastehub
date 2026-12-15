import React from 'react'
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native'
import {Brand} from '../components/Brand'
import {useNavigation} from "@react-navigation/native";
import type {NativeStackNavigationProp} from '@react-navigation/native-stack'
import {RootStackParamList} from "../navigation/types.ts";
import {useAppSelector} from "../hook/hook.ts";
import {UserKey} from "lucide-react-native/icons";
import type {Users} from "../api/typeApi.ts";

const restaurants = [
    {name: 'Bếp Nhà Mộc', category: 'Món Việt · Cơm nhà', rating: '4.9', time: '20–25 phút', distance: '0.8 km'},
    {name: 'Bánh Xèo Cô Ba', category: 'Đặc sản miền Nam', rating: '4.8', time: '25–30 phút', distance: '1.2 km'},
    {name: 'Cuốn & Chấm', category: 'Món cuốn · Healthy', rating: '4.7', time: '15–20 phút', distance: '1.6 km'},
]

const tabs = ['Trang chủ', 'Khám phá', 'Yêu thích', 'Đơn hàng']

export default function HomeScreen({onOpenRestaurant, users}: { onOpenRestaurant?: () => void; users?: Users | null }) {

    const Navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const {isAuthenticated} = useAppSelector((state) => state.Login)
    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

                <View style={styles.header}>
                    <Brand/>
                    {!isAuthenticated ? <TouchableOpacity accessibilityLabel="Login"
                                                         onPress={() => Navigation.navigate('Login')}
                                                         hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                        <UserKey/>
                    </TouchableOpacity> : <TouchableOpacity style={styles.avatar} accessibilityLabel="Tài khoản"
                                                            onPress={() => Navigation.navigate('Profile', { users })}
                                                            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                        {users?.avatarUrl ? (
                            <Image source={{uri: users.avatarUrl}} style={styles.avatarImage} />
                        ) : (
                            <Text style={styles.avatarText}>{users?.fullName?.trim().charAt(0).toUpperCase() || 'A'}</Text>
                        )}
                    </TouchableOpacity>}

                </View>

                <View style={styles.welcome}>
                    <Text style={styles.locationLabel}>ĐANG GIAO ĐẾN</Text>
                    <TouchableOpacity>
                        <Text style={styles.locationValue}>12 Nguyễn Huệ, Quận 1</Text>
                    </TouchableOpacity>
                    <Text style={styles.prompt}>Hôm nay bạn muốn ăn gì?</Text>
                </View>

                <View style={styles.searchBox}>
                    <Text style={styles.searchIcon}>Tìm</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm món ngon, quán ăn..."
                        placeholderTextColor="#9CA396"
                    />
                    <TouchableOpacity style={styles.filterBtn} accessibilityLabel="Bộ lọc">
                        <Text style={styles.filterText}>Lọc</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.sectionHeader}>
                    <View>
                        <Text style={styles.sectionEyebrow}>Gần bạn</Text>
                        <Text style={styles.sectionTitle}>Khám phá trên bản đồ</Text>
                    </View>
                    <TouchableOpacity><Text style={styles.link}>Xem lớn</Text></TouchableOpacity>
                </View>

                <View style={styles.mapCard}>
                    <Text style={styles.mapStreet}>Nguyễn Huệ · Lê Lợi</Text>
                    <View style={styles.pinRow}>
                        {restaurants.map((item) => (
                            <TouchableOpacity key={item.name} style={styles.mapPin} onPress={onOpenRestaurant}>
                                <View style={styles.pinDot}/>
                                <Text style={styles.pinText}>{item.time}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.sectionHeader}>
                    <View>
                        <Text style={styles.sectionEyebrow}>Được yêu thích</Text>
                        <Text style={styles.sectionTitle}>Quán ngon gần đây</Text>
                    </View>
                    <TouchableOpacity><Text style={styles.link}>Xem tất cả</Text></TouchableOpacity>
                </View>

                <View style={styles.list}>
                    {restaurants.map((item) => (
                        <TouchableOpacity key={item.name} style={styles.card} onPress={onOpenRestaurant}>
                            <View style={styles.thumb}>
                                <Text style={styles.thumbText}>{item.name.charAt(0)}</Text>
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>Giao 0đ</Text>
                                </View>
                            </View>
                            <View style={styles.cardBody}>
                                <Text style={styles.cardTitle}>{item.name}</Text>
                                <Text style={styles.cardSub}>{item.category}</Text>
                                <View style={styles.metaRow}>
                                    <Text style={styles.rating}>★ {item.rating}</Text>
                                    <Text style={styles.metaDot}>·</Text>
                                    <Text style={styles.cardMeta}>{item.time}</Text>
                                    <Text style={styles.metaDot}>·</Text>
                                    <Text style={styles.cardMeta}>{item.distance}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            <View style={styles.bottomNav}>
                {tabs.map((tab, idx) => (
                    <TouchableOpacity key={tab} style={styles.navItem}>
                        <View style={[styles.navDot, idx === 0 && styles.navDotActive]}/>
                        <Text style={[styles.navText, idx === 0 && styles.navTextActive]}>{tab}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {flex: 1, backgroundColor: '#F6F3EC'},
    scroll: {padding: 20, paddingBottom: 24},
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 15
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 2,
        borderColor: '#F27649',
        backgroundColor: '#25301D',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarImage: {width: '100%', height: '100%', borderRadius: 22},
    avatarText: {color: '#FFFFFF', fontWeight: '700', fontSize: 14},
    welcome: {gap: 4, marginBottom: 16},
    locationLabel: {fontSize: 11, fontWeight: '700', color: '#F27649', letterSpacing: 1},
    locationValue: {fontSize: 15, fontWeight: '700', color: '#25301D'},
    prompt: {fontSize: 20, fontWeight: '800', color: '#25301D', marginTop: 4},
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E2DAC5',
        paddingHorizontal: 14,
        height: 48,
        gap: 10,
        marginBottom: 24,
    },
    searchIcon: {fontSize: 12, fontWeight: '700', color: '#9CA396'},
    searchInput: {flex: 1, fontSize: 14, color: '#25301D'},
    filterBtn: {
        backgroundColor: '#F6F3EC',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    filterText: {fontSize: 12, fontWeight: '700', color: '#25301D'},
    sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12},
    sectionEyebrow: {fontSize: 11, fontWeight: '700', color: '#F27649', textTransform: 'uppercase', letterSpacing: 0.5},
    sectionTitle: {fontSize: 17, fontWeight: '800', color: '#25301D', marginTop: 2},
    link: {fontSize: 12, fontWeight: '700', color: '#F27649'},
    mapCard: {
        backgroundColor: '#E6EFE0',
        borderRadius: 20,
        padding: 16,
        marginBottom: 24,
        gap: 12,
    },
    mapStreet: {fontSize: 12, fontWeight: '600', color: '#4B5A42'},
    pinRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
    mapPin: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
    },
    pinDot: {width: 8, height: 8, borderRadius: 4, backgroundColor: '#F27649'},
    pinText: {fontSize: 12, fontWeight: '700', color: '#25301D'},
    list: {gap: 12},
    card: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 10,
        gap: 12,
        borderWidth: 1,
        borderColor: '#EAE3D2',
    },
    thumb: {
        width: 88,
        height: 88,
        borderRadius: 14,
        backgroundColor: '#F7D8C8',
        alignItems: 'center',
        justifyContent: 'center',
    },
    thumbText: {fontSize: 28, fontWeight: '800', color: '#F27649'},
    badge: {
        position: 'absolute',
        bottom: 6,
        left: 6,
        backgroundColor: '#25301D',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    badgeText: {color: '#FFFFFF', fontSize: 10, fontWeight: '700'},
    cardBody: {flex: 1, justifyContent: 'center', gap: 4},
    cardTitle: {fontSize: 15, fontWeight: '700', color: '#25301D'},
    cardSub: {fontSize: 12, color: '#6E7767'},
    metaRow: {flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2},
    rating: {fontSize: 12, fontWeight: '700', color: '#25301D'},
    metaDot: {fontSize: 12, color: '#C9C2B0'},
    cardMeta: {fontSize: 12, color: '#6E7767'},
    bottomNav: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 14,
        paddingBottom: 20,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#EAE3D2',
    },
    navItem: {alignItems: 'center', gap: 4},
    navDot: {width: 4, height: 4, borderRadius: 2, backgroundColor: 'transparent'},
    navDotActive: {backgroundColor: '#F27649'},
    navText: {fontSize: 11, color: '#9CA396', fontWeight: '600'},
    navTextActive: {color: '#25301D', fontWeight: '800'},
})
