import { useEffect, useState } from 'react'
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ArrowLeft, Calendar, Camera, Check, Lock, ShieldCheck } from 'lucide-react-native'
import * as ImagePicker from 'expo-image-picker'
import { GenderCode, updateProfileRequest, Users } from '../../api/typeApi.ts'

const colors = {
    cream: '#FFF8F1',
    white: '#FFFFFF',
    ink: '#2B1B14',
    muted: '#7A5C4E',
    placeholder: '#B8A598',
    line: '#EADFD3',
    lineSoft: '#F3EBE2',
    orange: '#C8442B',
    orangeSoft: '#FBE8E2',
    olive: '#6B7A3A',
    oliveSoft: '#EDF1E0',
    disabled: '#F6EFE7',
}

const radius = { sm: 10, md: 14, lg: 20 }

type Props = {
    initialUser: Users | null | undefined
    onBack: () => void
    onSave: (data: updateProfileRequest) => void
}

const GENDERS = ['Nữ', 'Nam', 'Khác'] as const

const GENDER_TO_CODE: Record<string, GenderCode> = {
    'Nữ': 'FEMALE',
    'Nam': 'MALE',
    'Khác': 'OTHER',
}

const CODE_TO_GENDER: Record<string, string> = {
    FEMALE: 'Nữ',
    MALE: 'Nam',
    OTHER: 'Khác',
}

export function PersonalInfoScreen({ initialUser, onBack, onSave }: Props) {
    const [fullName, setFullName] = useState(initialUser?.fullName ?? '')
    const [phone, setPhone] = useState(initialUser?.phone ?? '')
    const [avatarUrl, setAvatarUrl] = useState(initialUser?.avatarUrl)
    const [avatarAsset, setAvatarAsset] = useState<ImagePicker.ImagePickerAsset | null>(null)
    const [gender, setGender] = useState(CODE_TO_GENDER[initialUser?.gender ?? ''] || 'Nữ')
    const [birthday, setBirthday] = useState('18 / 08 / 1998')
    const [saved, setSaved] = useState(false)
    const [showDatePicker, setShowDatePicker] = useState(false)
    const [selDay, setSelDay] = useState(18)
    const [selMonth, setSelMonth] = useState(8)
    const [selYear, setSelYear] = useState(1998)

    const email = initialUser?.email ?? ''

    useEffect(() => {
        setFullName(initialUser?.fullName ?? '')
        setPhone(initialUser?.phone ?? '')
        setAvatarUrl(initialUser?.avatarUrl)
        setGender(CODE_TO_GENDER[initialUser?.gender ?? ''] || 'Nữ')
    }, [initialUser?.fullName, initialUser?.phone, initialUser?.avatarUrl, initialUser?.gender])

    const openDatePicker = () => {
        const parts = birthday.split('/').map((p) => parseInt(p.trim(), 10))
        if (parts.length === 3 && parts.every((n) => !isNaN(n))) {
            setSelDay(parts[0])
            setSelMonth(parts[1])
            setSelYear(parts[2])
        }
        setShowDatePicker(true)
    }

    const confirmDate = () => {
        const day = Math.min(selDay, daysInMonth(selYear, selMonth))
        const dd = String(day).padStart(2, '0')
        const mm = String(selMonth).padStart(2, '0')
        setBirthday(`${dd} / ${mm} / ${selYear}`)
        setShowDatePicker(false)
    }

    const pickAvatar = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (!permission.granted) return
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        })
        if (!result.canceled && result.assets.length > 0) {
            const asset = result.assets[0]
            setAvatarAsset(asset)
            setAvatarUrl(asset.uri)
        }
    }

    const save = () => {
        onSave({
            fullName: fullName.trim(),
            phone: phone || undefined,
            gender: GENDER_TO_CODE[gender],
            avatar: avatarAsset
                ? {
                    uri: avatarAsset.uri,
                    name: avatarAsset.fileName ?? 'avatar.jpg',
                    type: avatarAsset.mimeType ?? 'image/jpeg',
                }
                : null,
        })
        setSaved(true)
        setTimeout(() => setSaved(false), 2200)
    }

    const maxDay = daysInMonth(selYear, selMonth)

    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={styles.header}>
                    <Pressable style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]} onPress={onBack}>
                        <ArrowLeft size={20} color={colors.ink} />
                    </Pressable>
                    <Text style={styles.headerTitle}>Thông tin cá nhân</Text>
                    <View style={styles.headerSpace} />
                </View>

                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                    {/* Avatar */}
                    <View style={styles.avatarArea}>
                        <Pressable onPress={pickAvatar} style={styles.avatarRing}>
                            <View style={styles.avatar}>
                                {avatarUrl ? (
                                    <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
                                ) : (
                                    <Text style={styles.avatarText}>{fullName.trim().charAt(0).toUpperCase() || 'A'}</Text>
                                )}
                            </View>
                            <View style={styles.cameraBadge}>
                                <Camera size={15} color={colors.white} />
                            </View>
                        </Pressable>
                        <Text style={styles.avatarName}>{fullName.trim() || 'Tên của bạn'}</Text>
                        <Pressable onPress={pickAvatar}>
                            <Text style={styles.avatarLink}>Đổi ảnh đại diện</Text>
                        </Pressable>
                    </View>

                    {/* Thông tin cơ bản */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Thông tin cơ bản</Text>
                        <View style={styles.verified}>
                            <ShieldCheck size={12} color={colors.olive} />
                            <Text style={styles.verifiedText}>Đã xác minh</Text>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <ProfileField label="Họ và tên" value={fullName} onChangeText={setFullName} placeholder="Nhập họ và tên" autoCapitalize="words" />

                        <View style={styles.divider} />

                        <View style={styles.field}>
                            <Text style={styles.label}>Email</Text>
                            <View style={[styles.inputWrap, styles.inputDisabled]}>
                                <Text style={[styles.input, styles.inputText, styles.textMuted]} numberOfLines={1}>{email || 'Chưa có email'}</Text>
                                <View style={styles.inputIcon}>
                                    <Lock size={16} color={colors.placeholder} />
                                </View>
                            </View>
                            <Text style={styles.helper}>Email dùng để đăng nhập nên không thể thay đổi.</Text>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.field}>
                            <Text style={styles.label}>Số điện thoại</Text>
                            <PhoneInput value={phone} onChangeText={setPhone} />
                        </View>
                    </View>

                    {/* Thông tin thêm */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Thông tin thêm</Text>
                    </View>

                    <View style={styles.card}>
                        <View style={styles.field}>
                            <Text style={styles.label}>Ngày sinh</Text>
                            <Pressable style={({ pressed }) => [styles.inputWrap, pressed && styles.pressed]} onPress={openDatePicker}>
                                <Text style={[styles.input, styles.inputText, !birthday && styles.placeholderText]}>{birthday || 'DD / MM / YYYY'}</Text>
                                <View style={styles.inputIcon}>
                                    <Calendar size={18} color={colors.muted} />
                                </View>
                            </Pressable>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.field}>
                            <Text style={styles.label}>Giới tính</Text>
                            <View style={styles.genderRow}>
                                {GENDERS.map((option) => {
                                    const active = gender === option
                                    return (
                                        <Pressable key={option} style={[styles.genderButton, active && styles.genderActive]} onPress={() => setGender(option)}>
                                            <View style={[styles.radio, active && styles.radioActive]}>
                                                {active && <View style={styles.radioDot} />}
                                            </View>
                                            <Text style={[styles.genderText, active && styles.genderTextActive]}>{option}</Text>
                                        </Pressable>
                                    )
                                })}
                            </View>
                        </View>
                    </View>

                    <View style={styles.privacy}>
                        <ShieldCheck size={18} color={colors.olive} />
                        <Text style={styles.privacyText}>Thông tin của bạn chỉ được dùng để cá nhân hoá trải nghiệm và hỗ trợ giao hàng.</Text>
                    </View>
                </ScrollView>

                {/* Footer */}
                <View style={styles.footer}>
                    {saved && (
                        <View style={styles.saved}>
                            <View style={styles.savedIcon}>
                                <Check size={12} color={colors.white} strokeWidth={3} />
                            </View>
                            <Text style={styles.savedText}>Đã lưu thay đổi</Text>
                        </View>
                    )}
                    <Pressable style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]} onPress={save}>
                        <Text style={styles.saveText}>Lưu thay đổi</Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>

            {/* Date picker */}
            <Modal visible={showDatePicker} transparent animationType="slide" onRequestClose={() => setShowDatePicker(false)}>
                <View style={styles.modalOverlay}>
                    <Pressable style={styles.flex} onPress={() => setShowDatePicker(false)} />
                    <View style={styles.datePicker}>
                        <View style={styles.sheetHandle} />
                        <View style={styles.datePickerHeader}>
                            <Text style={styles.datePickerTitle}>Chọn ngày sinh</Text>
                            <Pressable onPress={() => setShowDatePicker(false)}>
                                <Text style={styles.datePickerClose}>Đóng</Text>
                            </Pressable>
                        </View>
                        <View style={styles.datePickerBody}>
                            <DateColumn label="Ngày" values={Array.from({ length: maxDay }, (_, i) => i + 1)} selected={Math.min(selDay, maxDay)} onSelect={setSelDay} pad />
                            <DateColumn label="Tháng" values={Array.from({ length: 12 }, (_, i) => i + 1)} selected={selMonth} onSelect={setSelMonth} pad />
                            <DateColumn label="Năm" values={Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i)} selected={selYear} onSelect={setSelYear} />
                        </View>
                        <Pressable style={({ pressed }) => [styles.dateConfirm, pressed && styles.pressed]} onPress={confirmDate}>
                            <Text style={styles.dateConfirmText}>Xác nhận</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    )
}

function daysInMonth(year: number, month: number) {
    return new Date(year, month, 0).getDate()
}

function PhoneInput({ value, onChangeText }: { value: string; onChangeText: (v: string) => void }) {
    const [focused, setFocused] = useState(false)
    return (
        <View style={[styles.inputWrap, focused && styles.inputFocused]}>
            <View style={styles.prefix}>
                <Text style={styles.flag}>VN</Text>
                <Text style={styles.prefixText}>+84</Text>
            </View>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                keyboardType="phone-pad"
                placeholder="912 345 678"
                placeholderTextColor={colors.placeholder}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
            />
        </View>
    )
}

function DateColumn({ label, values, selected, onSelect, pad = false }: {
    label: string
    values: number[]
    selected: number
    onSelect: (value: number) => void
    pad?: boolean
}) {
    return (
        <View style={styles.dateColumn}>
            <Text style={styles.dateColumnLabel}>{label}</Text>
            <ScrollView style={styles.dateList} showsVerticalScrollIndicator={false}>
                {values.map((value) => {
                    const active = value === selected
                    return (
                        <Pressable key={value} style={[styles.dateItem, active && styles.dateItemActive]} onPress={() => onSelect(value)}>
                            <Text style={[styles.dateItemText, active && styles.dateItemTextActive]}>
                                {pad ? String(value).padStart(2, '0') : value}
                            </Text>
                        </Pressable>
                    )
                })}
            </ScrollView>
        </View>
    )
}

function ProfileField({ label, autoCapitalize = 'none', ...props }: {
    label: string
    value: string
    onChangeText: (value: string) => void
    placeholder: string
    keyboardType?: 'default' | 'email-address'
    autoCapitalize?: 'none' | 'words'
}) {
    const [focused, setFocused] = useState(false)
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <View style={[styles.inputWrap, focused && styles.inputFocused]}>
                <TextInput
                    {...props}
                    style={styles.input}
                    autoCapitalize={autoCapitalize}
                    placeholderTextColor={colors.placeholder}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.cream },
    flex: { flex: 1 },
    pressed: { opacity: 0.85 },

    header: { height: 64, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    headerButton: { width: 42, height: 42, borderWidth: 1, borderColor: colors.line, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
    headerTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
    headerSpace: { width: 42 },

    content: { paddingHorizontal: 20, paddingBottom: 140 },

    avatarArea: { paddingTop: 8, paddingBottom: 26, alignItems: 'center' },
    avatarRing: { width: 112, height: 112, borderRadius: 56, borderWidth: 2, borderColor: colors.orange, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
    avatar: { width: 98, height: 98, borderRadius: 49, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.orange },
    avatarImage: { width: '100%', height: '100%' },
    avatarText: { color: colors.white, fontSize: 38, fontWeight: '800' },
    cameraBadge: { position: 'absolute', right: 0, bottom: 2, width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: colors.cream, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
    avatarName: { marginTop: 14, color: colors.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
    avatarLink: { marginTop: 4, color: colors.orange, fontSize: 13, fontWeight: '700' },

    sectionHeader: { marginBottom: 10, marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sectionTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
    verified: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, backgroundColor: colors.oliveSoft, flexDirection: 'row', alignItems: 'center', gap: 5 },
    verifiedText: { color: colors.olive, fontSize: 11, fontWeight: '700' },

    card: { marginBottom: 20, padding: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.lineSoft, backgroundColor: colors.white, shadowColor: colors.ink, shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
    divider: { height: 1, marginVertical: 16, backgroundColor: colors.lineSoft },

    field: { gap: 8 },
    label: { color: colors.ink, fontSize: 13, fontWeight: '700' },
    helper: { color: colors.muted, fontSize: 11 },
    inputWrap: { height: 52, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.cream, flexDirection: 'row', alignItems: 'center' },
    inputFocused: { borderColor: colors.orange, backgroundColor: colors.white },
    inputDisabled: { backgroundColor: colors.disabled, borderColor: colors.lineSoft },
    input: { height: '100%', flex: 1, paddingHorizontal: 14, color: colors.ink, fontSize: 15, fontWeight: '500' },
    inputText: { textAlignVertical: 'center', lineHeight: 50 },
    textMuted: { color: colors.muted },
    placeholderText: { color: colors.placeholder },
    inputIcon: { width: 46, alignItems: 'center' },

    prefix: { height: 28, paddingHorizontal: 12, borderRightWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 7 },
    flag: { paddingHorizontal: 5, paddingVertical: 3, borderRadius: 4, overflow: 'hidden', color: colors.white, backgroundColor: '#DF3346', fontSize: 9, fontWeight: '800' },
    prefixText: { color: colors.ink, fontSize: 14, fontWeight: '700' },

    genderRow: { flexDirection: 'row', gap: 8 },
    genderButton: { height: 48, flex: 1, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.cream, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
    genderActive: { borderColor: colors.orange, backgroundColor: colors.orangeSoft },
    radio: { width: 16, height: 16, borderWidth: 1.5, borderColor: colors.placeholder, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    radioActive: { borderColor: colors.orange },
    radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.orange },
    genderText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
    genderTextActive: { color: colors.orange },

    privacy: { padding: 14, borderRadius: radius.md, backgroundColor: colors.oliveSoft, flexDirection: 'row', alignItems: 'center', gap: 10 },
    privacyText: { flex: 1, color: colors.muted, fontSize: 12, lineHeight: 18 },

    footer: { position: 'absolute', right: 0, bottom: 0, left: 0, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 14, borderTopWidth: 1, borderColor: colors.lineSoft, backgroundColor: colors.cream },
    saved: { position: 'absolute', top: -46, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', gap: 8 },
    savedIcon: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.olive },
    savedText: { color: colors.white, fontSize: 12, fontWeight: '700' },
    saveButton: { height: 54, borderRadius: 16, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', shadowColor: colors.orange, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
    saveText: { color: colors.white, fontSize: 15, fontWeight: '800' },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(43,27,20,0.45)' },
    datePicker: { backgroundColor: colors.white, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30 },
    sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 14, backgroundColor: colors.line },
    datePickerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    datePickerTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
    datePickerClose: { color: colors.muted, fontSize: 14, fontWeight: '700' },
    datePickerBody: { flexDirection: 'row', gap: 10, height: 210 },
    dateColumn: { flex: 1 },
    dateColumnLabel: { textAlign: 'center', color: colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 8 },
    dateList: { flex: 1 },
    dateItem: { alignItems: 'center', paddingVertical: 11, borderRadius: 12, marginBottom: 2 },
    dateItemActive: { backgroundColor: colors.orangeSoft },
    dateItemText: { color: colors.muted, fontSize: 15, fontWeight: '600' },
    dateItemTextActive: { color: colors.orange, fontWeight: '800' },
    dateConfirm: { marginTop: 16, height: 52, borderRadius: 16, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
    dateConfirmText: { color: colors.white, fontSize: 15, fontWeight: '800' },
})