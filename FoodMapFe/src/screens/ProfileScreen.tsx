
import React from 'react'
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
    ArrowLeft,
    LogOut,
    ChevronRight,
    UserRound,
    MapPin,
    Heart,
    ShoppingBag,
    Settings,
    CircleHelp,
} from 'lucide-react-native'
import {Users} from "../api/typeApi.ts";

type Props = {
    onLogout: () => void
    onBack: () => void
    users?: Users | null
    onEditProfile:()=>void
}

const profileItems = [
    {
        id: 'edit',
        title: 'Thông tin cá nhân',
        subtitle: 'Tên, số điện thoại, email',
        icon: UserRound,
    },
    {
        id: 'address',
        title: 'Địa chỉ giao hàng',
        subtitle: 'Quản lý địa chỉ của bạn',
        icon: MapPin,
    },
    {
        id: 'orders',
        title: 'Đơn hàng của tôi',
        subtitle: 'Theo dõi lịch sử đơn hàng',
        icon: ShoppingBag,
    },
    {
        id: 'favorite',
        title: 'Quán ăn yêu thích',
        subtitle: 'Những địa điểm bạn đã lưu',
        icon: Heart,
    },
    {
        id: 'settings',
        title: 'Cài đặt',
        subtitle: 'Tùy chỉnh ứng dụng',
        icon: Settings,
    },
    {
        id: 'help',
        title: 'Trợ giúp',
        subtitle: 'Liên hệ và hỗ trợ',
        icon: CircleHelp,
    },
]

export default function ProfileScreen({ onLogout, onBack, users ,onEditProfile}: Props) {
    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.topBar}>
                <Pressable
                    onPress={onBack}
                    style={styles.iconBtn}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel="Quay lại"
                >
                    <ArrowLeft size={21} color="#25301D" />
                </Pressable>

                <Text style={styles.headerTitle}>Tài khoản</Text>

                <Pressable
                    onPress={onLogout}
                    style={styles.iconBtn}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel="Đăng xuất"
                >
                    <LogOut size={20} color="#F27649" />
                </Pressable>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.profileCard}>
                    <View style={styles.avatar}>
                        {users?.avatarUrl ? (
                            <Image source={{uri: users.avatarUrl}} style={styles.avatarImage} />
                        ) : (
                            <Text style={styles.avatarText}>{users?.fullName?.trim().charAt(0).toUpperCase() || 'A'}</Text>
                        )}
                    </View>

                    <View style={styles.profileInfo}>
                        <Text style={styles.name}>{users?.fullName}</Text>
                        <Text style={styles.email}>
                            {users?.email}
                        </Text>

                        <View style={styles.memberBadge}>
                            <Text style={styles.memberText}>
                                Thành viên FoodMap
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        TÀI KHOẢN CỦA TÔI
                    </Text>

                    <View style={styles.menuCard}>
                        {profileItems.map((item, index) => {
                            const Icon = item.icon

                            return (
                                <Pressable
                                    key={item.id}
                                    style={({ pressed }) => [
                                        styles.menuItem,
                                        pressed && styles.menuItemPressed,
                                        index !== profileItems.length - 1 &&
                                        styles.menuBorder,
                                    ]}
                                    onPress={() => {
                                        if (item.id=="edit") {
                                            onEditProfile()
                                        }
                                    }}
                                >
                                    <View style={styles.menuIcon}>
                                        <Icon
                                            size={20}
                                            color="#F27649"
                                        />
                                    </View>

                                    <View style={styles.menuContent}>
                                        <Text style={styles.menuTitle}>
                                            {item.title}
                                        </Text>
                                        <Text style={styles.menuSubtitle}>
                                            {item.subtitle}
                                        </Text>
                                    </View>

                                    <ChevronRight
                                        size={19}
                                        color="#A5AA9D"
                                    />
                                </Pressable>
                            )
                        })}
                    </View>
                </View>
                <Pressable
                    onPress={onLogout}
                    style={({ pressed }) => [
                        styles.logoutButton,
                        pressed && { opacity: 0.7 },
                    ]}
                >
                    <LogOut size={19} color="#E45F45" />
                    <Text style={styles.logoutText}>Đăng xuất</Text>
                </Pressable>

                <Text style={styles.version}>
                    FoodMap Mobile · Version 1.0.0
                </Text>

            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F6F3EC',
    },

    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },

    iconBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    headerTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#25301D',
    },

    scroll: {
        flex: 1,
    },

    scrollContent: {
        padding: 20,
        paddingBottom: 35,
    },

    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 20,
        gap: 16,
        borderWidth: 1,
        borderColor: '#EAE3D2',
    },

    avatar: {
        width: 68,
        height: 68,
        borderRadius: 34,
        borderWidth: 2.5,
        borderColor: '#F27649',
        backgroundColor: '#25301D',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },

    avatarImage: {width: '100%', height: '100%', borderRadius: 34},

    avatarText: {
        fontSize: 28,
        fontWeight: '800',
        color: '#FFFFFF',
    },

    profileInfo: {
        flex: 1,
        gap: 5,
    },

    name: {
        fontSize: 18,
        fontWeight: '800',
        color: '#25301D',
    },

    email: {
        fontSize: 12,
        color: '#858B7E',
    },

    memberBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#FFF0E8',
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 8,
        marginTop: 3,
    },

    memberText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#F27649',
    },

    section: {
        marginTop: 28,
    },

    sectionTitle: {
        fontSize: 11,
        fontWeight: '800',
        color: '#858B7E',
        letterSpacing: 1,
        marginBottom: 12,
    },

    menuCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#EAE3D2',
    },

    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        gap: 12,
    },

    menuItemPressed: {
        opacity: 0.6,
    },

    menuBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#F0ECE2',
    },

    menuIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#FFF0E8',
        alignItems: 'center',
        justifyContent: 'center',
    },

    menuContent: {
        flex: 1,
        gap: 4,
    },

    menuTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#25301D',
    },

    menuSubtitle: {
        fontSize: 11,
        color: '#92988A',
    },

    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: '#FFF0E8',
        borderRadius: 14,
        paddingVertical: 15,
        marginTop: 25,
    },

    logoutText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#E45F45',
    },

    version: {
        textAlign: 'center',
        color: '#A5AA9D',
        fontSize: 11,
        marginTop: 22,
    },
})
