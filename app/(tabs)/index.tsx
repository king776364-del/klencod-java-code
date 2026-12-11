import { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

type Tab = "chats" | "statuses" | "contacts" | "settings";
type Chat = { id: string; name: string; preview: string; time: string; unread: number; color: string; initials: string; online?: boolean };
type Message = { id: string; text: string; mine: boolean; time: string };

const C = {
  ink: "#18372F",
  muted: "#70827C",
  brand: "#287A68",
  pale: "#E5F1EC",
  canvas: "#F7FAF8",
  white: "#FFFFFF",
  line: "#E7EEEA",
  gold: "#D8A74E",
  danger: "#A94442",
};

const BRAND_IMAGE = "/manus-storage/public/async-images/oAoDe0vRAkAcV95aDWpZPH/image-1.webp";
const DEMO_CODE = "123456";
const initialChats: Chat[] = [
  { id: "1", name: "أمينة العريقي", preview: "تمام، أشوفك بعد العصر إن شاء الله", time: "الآن", unread: 2, color: "#DCEEE6", initials: "أع", online: true },
  { id: "2", name: "مجموعة الأصدقاء", preview: "سالم: أرسلت الموقع للمجموعة", time: "١٢:٤٥", unread: 4, color: "#F4E9D5", initials: "صد" },
  { id: "3", name: "خالد محمد", preview: "مقطع صوتي · 0:18", time: "١١:٣٠", unread: 0, color: "#E5E8F3", initials: "خم", online: true },
  { id: "4", name: "سارة", preview: "شكرًا لك، وصلتني الصور", time: "أمس", unread: 0, color: "#F1E1E1", initials: "س" },
  { id: "5", name: "أخبار الحارة", preview: "تمت إضافة إعلان جديد", time: "أمس", unread: 0, color: "#E8EDDB", initials: "أح" },
];
const initialMessages: Record<string, Message[]> = {
  "1": [
    { id: "m1", text: "السلام عليكم، كيف حالك؟", mine: false, time: "١:٢٥ م" },
    { id: "m2", text: "وعليكم السلام، بخير الحمد لله. وأنتِ؟", mine: true, time: "١:٢٧ م" },
    { id: "m3", text: "تمام، أشوفك بعد العصر إن شاء الله", mine: false, time: "١:٣٠ م" },
  ],
  "2": [{ id: "m4", text: "أرسلت الموقع للمجموعة", mine: false, time: "١٢:٤٥ م" }],
};
const contacts = [
  { name: "أمينة العريقي", initials: "أع", color: "#DCEEE6", online: true },
  { name: "خالد محمد", initials: "خم", color: "#E5E8F3", online: true },
  { name: "سارة", initials: "س", color: "#F1E1E1" },
  { name: "عبدالرحمن", initials: "ع", color: "#F4E9D5" },
  { name: "هند", initials: "هـ", color: "#E8EDDB" },
];

function Mark({ size = 58 }: { size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.markWrap, { width: size, height: size, borderRadius: size * 0.32 }]}>
      <Image source={{ uri: BRAND_IMAGE }} onError={() => setFailed(true)} style={{ width: size, height: size, borderRadius: size * 0.32 }} resizeMode="cover" />
      <View style={[styles.markFallback, { opacity: failed ? 1 : 0 }]}><Ionicons name="chatbubble-ellipses" size={size * 0.52} color={C.brand} /></View>
    </View>
  );
}

function Avatar({ name, initials, color, size = 54, online = false }: { name: string; initials: string; color: string; size?: number; online?: boolean }) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
        <Text style={[styles.avatarText, { fontSize: Math.max(15, size * 0.29) }]}>{initials}</Text>
      </View>
      {online ? <View style={styles.onlineDot} /> : null}
    </View>
  );
}

function DemoNotice({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.notice, compact && styles.noticeCompact]}>
      <Ionicons name="information-circle-outline" size={18} color={C.brand} />
      <Text style={styles.noticeText}>
        {compact ? "معاينة فقط · لا ترسل بيانات خاصة" : "نسخة معاينة: التسجيل والرسائل وقاعدة البيانات الخاصة بالحسابات غير مفعّلة بعد."}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const [inDemo, setInDemo] = useState(false);
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [identifier, setIdentifier] = useState("+967 ");
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<Tab>("chats");
  const [search, setSearch] = useState("");
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [draft, setDraft] = useState("");
  const [chats, setChats] = useState(initialChats);
  const [messagesByChat, setMessagesByChat] = useState(initialMessages);

  const visibleChats = useMemo(() => chats.filter((item) => item.name.includes(search) || item.preview.includes(search)), [chats, search]);

  const continueAuth = () => {
    const value = identifier.trim();
    const valid = method === "phone" ? /^\+?[0-9\s()-]{7,20}$/.test(value) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!valid) {
      setNotice(method === "phone" ? "أدخل الرقم بصيغة دولية، مثل +967 7xx xxx xxx" : "تحقق من كتابة البريد الإلكتروني بصورة صحيحة");
      return;
    }
    setNotice("");
    setOtpStep(true);
  };

  const verifyDemo = () => {
    if (otp !== DEMO_CODE) {
      setNotice("رمز المعاينة هو 123456. هذا الرمز لا يثبت ملكية رقم أو بريد.");
      return;
    }
    setInDemo(true);
    setNotice("");
  };

  const sendMessage = () => {
    const text = draft.trim();
    if (!text || !activeChat) return;
    const now = new Date().toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" });
    const next: Message = { id: `${Date.now()}`, text, mine: true, time: now };
    setMessagesByChat((all) => ({ ...all, [activeChat.id]: [...(all[activeChat.id] ?? []), next] }));
    setChats((all) => all.map((chat) => chat.id === activeChat.id ? { ...chat, preview: text, time: "الآن" } : chat));
    setDraft("");
  };

  if (!inDemo) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
          <View style={styles.authTop}>
            <Mark size={78} />
            <Text style={styles.brandTitle}>واتساب أبو يمن بلس</Text>
            <Text style={styles.brandSubtitle}>قريبون، أينما كنتم</Text>
          </View>
          <View style={styles.authCard}>
            {otpStep ? (
              <>
                <Pressable onPress={() => { setOtpStep(false); setOtp(""); setNotice(""); }} style={styles.backLink}>
                  <Ionicons name="arrow-forward" size={18} color={C.brand} /><Text style={styles.backText}>تغيير {method === "phone" ? "رقم الهاتف" : "البريد"}</Text>
                </Pressable>
                <Text style={styles.cardTitle}>أدخل رمز التحقق</Text>
                <Text style={styles.cardSubtitle}>أرسلنا رمزًا إلى {identifier.trim()} — في نسخة المعاينة لم يُرسل أي رمز فعلي.</Text>
                <TextInput value={otp} onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" placeholderTextColor="#A3B1AC" keyboardType="number-pad" maxLength={6} style={[styles.input, styles.otpInput]} textAlign="center" />
                <View style={styles.previewCode}><Ionicons name="flask-outline" size={16} color={C.gold} /><Text style={styles.previewCodeText}>رمز المعاينة فقط: 123456</Text></View>
                {notice ? <Text style={styles.errorText}>{notice}</Text> : null}
                <Pressable onPress={verifyDemo} style={styles.primaryButton}><Text style={styles.primaryButtonText}>تحقق للمعاينة</Text></Pressable>
              </>
            ) : (
              <>
                <Text style={styles.cardTitle}>ابدأ محادثاتك</Text>
                <Text style={styles.cardSubtitle}>اختر طريقة الدخول لمعاينة التطبيق. يلزم تفعيل مزوّدات التحقق للدخول الحقيقي.</Text>
                <View style={styles.segment}>
                  <Pressable onPress={() => { setMethod("phone"); setIdentifier("+967 "); setNotice(""); }} style={[styles.segmentButton, method === "phone" && styles.segmentActive]}><Text style={[styles.segmentText, method === "phone" && styles.segmentTextActive]}>رقم الهاتف</Text></Pressable>
                  <Pressable onPress={() => { setMethod("email"); setIdentifier(""); setNotice(""); }} style={[styles.segmentButton, method === "email" && styles.segmentActive]}><Text style={[styles.segmentText, method === "email" && styles.segmentTextActive]}>البريد الإلكتروني</Text></Pressable>
                </View>
                <Text style={styles.inputLabel}>{method === "phone" ? "رقمك مع مفتاح الدولة" : "بريدك الإلكتروني"}</Text>
                <TextInput value={identifier} onChangeText={setIdentifier} placeholder={method === "phone" ? "+967 7xx xxx xxx" : "name@example.com"} placeholderTextColor="#9AA9A3" keyboardType={method === "phone" ? "phone-pad" : "email-address"} autoCapitalize="none" style={styles.input} textAlign="right" />
                {method === "phone" ? <Text style={styles.helper}>اكتب مفتاح الدولة مع الرقم؛ مثال اليمن +967 أو السعودية +966.</Text> : <Text style={styles.helper}>سيظهر مسار رمز البريد للمعاينة فقط حتى نربط خدمة الإرسال.</Text>}
                {notice ? <Text style={styles.errorText}>{notice}</Text> : null}
                <Pressable onPress={continueAuth} style={styles.primaryButton}><Text style={styles.primaryButtonText}>متابعة</Text><Ionicons name="arrow-back" size={18} color="white" /></Pressable>
                <View style={styles.dividerRow}><View style={styles.divider} /><Text style={styles.dividerText}>أو</Text><View style={styles.divider} /></View>
                <Pressable onPress={() => setNotice("دخول Google غير مفعّل بعد. يلزم ربط مشروع OAuth قبل استخدام حساب حقيقي.")} style={styles.googleButton}><Text style={styles.googleG}>G</Text><Text style={styles.googleText}>المتابعة باستخدام Google</Text></Pressable>
                <Pressable onPress={() => { setInDemo(true); setTab("chats"); }} style={styles.demoLink}><Text style={styles.demoLinkText}>تصفح التطبيق دون تسجيل</Text><Ionicons name="arrow-back" size={16} color={C.brand} /></Pressable>
              </>
            )}
          </View>
          <DemoNotice />
          <Text style={styles.privacyLine}>لا تستخدم بيانات حقيقية أو خاصة في هذه المعاينة.</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (activeChat) {
    const messages = messagesByChat[activeChat.id] ?? [];
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.chatHeader}>
          <Pressable onPress={() => setActiveChat(null)} style={styles.headerIcon}><Ionicons name="arrow-forward" size={23} color={C.ink} /></Pressable>
          <Avatar name={activeChat.name} initials={activeChat.initials} color={activeChat.color} size={42} online={activeChat.online} />
          <View style={styles.chatHeaderInfo}><Text style={styles.chatHeaderName}>{activeChat.name}</Text><Text style={styles.chatHeaderStatus}>{activeChat.online ? "متصل الآن" : "آخر ظهور اليوم"}</Text></View>
          <Pressable style={styles.headerIcon} onPress={() => setNotice("المكالمات غير متاحة في نموذج المعاينة.")}><Ionicons name="call-outline" size={21} color={C.ink} /></Pressable>
          <Pressable style={styles.headerIcon} onPress={() => setNotice("هذه المحادثة تجريبية وليست محفوظة في قاعدة البيانات.")}><Ionicons name="ellipsis-vertical" size={20} color={C.ink} /></Pressable>
        </View>
        <DemoNotice compact />
        <ScrollView contentContainerStyle={styles.messageList}>
          <View style={styles.datePill}><Text style={styles.datePillText}>اليوم</Text></View>
          {(messages.length ? messages : [{ id: "welcome", text: "ابدأ المحادثة برسالة جديدة", mine: false, time: "" }]).map((message) => (
            <View key={message.id} style={[styles.messageBubble, message.mine ? styles.myBubble : styles.theirBubble]}>
              <Text style={styles.messageText}>{message.text}</Text>{message.time ? <Text style={styles.messageTime}>{message.time}{message.mine ? "  ✓✓" : ""}</Text> : null}
            </View>
          ))}
          {notice ? <Text style={styles.inlineNotice}>{notice}</Text> : null}
        </ScrollView>
        <View style={styles.composerRow}>
          <Pressable style={styles.composerAttach} onPress={() => setNotice("إرسال الملفات غير متاح في المعاينة.")}><Ionicons name="add-circle-outline" size={26} color={C.brand} /></Pressable>
          <TextInput value={draft} onChangeText={setDraft} placeholder="اكتب رسالة" placeholderTextColor="#93A39D" style={styles.composerInput} multiline textAlign="right" />
          <Pressable style={[styles.sendButton, !draft.trim() && styles.sendButtonIdle]} onPress={sendMessage}><Ionicons name="send" size={17} color="white" /></Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const openChat = (chat: Chat) => { setActiveChat(chat); setNotice(""); };
  const startContactChat = (contact: typeof contacts[number]) => {
    const existing = chats.find((chat) => chat.name === contact.name);
    if (existing) return openChat(existing);
    const created: Chat = { id: `contact-${contact.name}`, name: contact.name, preview: "ابدأ محادثة جديدة", time: "الآن", unread: 0, color: contact.color, initials: contact.initials, online: contact.online };
    setChats((all) => [created, ...all]);
    openChat(created);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.appHeader}>
        <View style={styles.headerBrand}><Mark size={40} /><View><Text style={styles.appTitle}>أبو يمن بلس</Text><Text style={styles.appTag}>مراسلتكم أقرب</Text></View></View>
        <View style={styles.headerActions}>
          <Pressable style={styles.roundIcon} onPress={() => setNotice("البحث في المعاينة يقتصر على المحتوى الظاهر.")}><Ionicons name="search-outline" size={20} color={C.ink} /></Pressable>
          <Pressable style={styles.roundIcon} onPress={() => setNotice("القائمة الإضافية للمعاينة.")}><Ionicons name="ellipsis-vertical" size={20} color={C.ink} /></Pressable>
        </View>
      </View>
      <DemoNotice compact />
      {tab === "chats" ? (
        <>
          <View style={styles.searchBox}><Ionicons name="search-outline" size={18} color={C.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="ابحث في المحادثات" placeholderTextColor="#93A39D" style={styles.searchInput} textAlign="right" /></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {["الكل", "غير المقروءة", "المجموعات"].map((label, index) => <Pressable key={label} style={[styles.filterChip, index === 0 && styles.filterActive]}><Text style={[styles.filterText, index === 0 && styles.filterTextActive]}>{label}</Text></Pressable>)}
          </ScrollView>
          <ScrollView contentContainerStyle={styles.listContent}>
            <Text style={styles.sectionTitle}>محادثاتك <Text style={styles.countText}>({visibleChats.length})</Text></Text>
            {visibleChats.map((chat) => (
              <Pressable key={chat.id} onPress={() => openChat(chat)} style={styles.chatRow}>
                <Avatar name={chat.name} initials={chat.initials} color={chat.color} online={chat.online} />
                <View style={styles.chatRowBody}>
                  <View style={styles.rowTop}><Text numberOfLines={1} style={styles.chatName}>{chat.name}</Text><Text style={styles.timeText}>{chat.time}</Text></View>
                  <View style={styles.rowBottom}><Text numberOfLines={1} style={styles.chatPreview}>{chat.preview}</Text>{chat.unread > 0 ? <View style={styles.unreadBadge}><Text style={styles.unreadText}>{chat.unread}</Text></View> : <Ionicons name="checkmark-done" size={16} color="#8EA099" />}</View>
                </View>
              </Pressable>
            ))}
            {visibleChats.length === 0 ? <Text style={styles.emptyText}>لم نعثر على محادثات بهذا الاسم.</Text> : null}
            <View style={styles.securityCard}><Ionicons name="shield-checkmark-outline" size={20} color={C.brand} /><View style={{ flex: 1 }}><Text style={styles.securityTitle}>بيانات تجريبية</Text><Text style={styles.securityBody}>لا تُحفظ هذه الرسائل في قاعدة البيانات قبل تفعيل تسجيل دخول حقيقي وربط الحساب.</Text></View></View>
          </ScrollView>
          <Pressable style={styles.fab} onPress={() => setTab("contacts")}><Ionicons name="chatbubble-ellipses" size={23} color="white" /></Pressable>
        </>
      ) : null}

      {tab === "statuses" ? (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.sectionTitle}>الحالات</Text>
          <Pressable onPress={() => setNotice("نشر الحالة غير مفعّل في هذه المعاينة.")} style={styles.statusRow}><View style={styles.statusAdd}><Avatar name="أنت" initials="أ" color={C.pale} size={54} /></View><View style={styles.chatRowBody}><Text style={styles.chatName}>حالتي</Text><Text style={styles.chatPreview}>اضغط لإضافة تحديث</Text></View><Ionicons name="add-circle" size={22} color={C.brand} /></Pressable>
          <Text style={styles.subSection}>آخر التحديثات</Text>
          {contacts.slice(0, 4).map((person, index) => <Pressable key={person.name} style={styles.statusRow} onPress={() => setNotice("عرض الحالة التوضيحية فقط.")}><View style={[styles.storyRing, index % 2 === 0 && styles.storySeen]}><Avatar name={person.name} initials={person.initials} color={person.color} size={48} /></View><View style={styles.chatRowBody}><Text style={styles.chatName}>{person.name}</Text><Text style={styles.chatPreview}>{index === 0 ? "منذ ١٥ دقيقة" : "منذ ساعة"}</Text></View></Pressable>)}
          {notice ? <Text style={styles.inlineNotice}>{notice}</Text> : null}
          <DemoNotice />
        </ScrollView>
      ) : null}

      {tab === "contacts" ? (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.sectionTitle}>جهات الاتصال</Text><Text style={styles.mutedIntro}>ابدأ محادثة مع أحد الأسماء التجريبية</Text>
          {contacts.map((person) => <Pressable key={person.name} style={styles.contactRow} onPress={() => startContactChat(person)}><Avatar name={person.name} initials={person.initials} color={person.color} online={person.online} /><View style={styles.chatRowBody}><Text style={styles.chatName}>{person.name}</Text><Text style={styles.chatPreview}>{person.online ? "متصل الآن" : "متاح للمراسلة"}</Text></View><Ionicons name="chatbubble-outline" size={20} color={C.brand} /></Pressable>)}
        </ScrollView>
      ) : null}

      {tab === "settings" ? (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.sectionTitle}>الإعدادات</Text>
          <View style={styles.profileCard}><Avatar name="حساب المعاينة" initials="م" color={C.pale} size={68} /><View style={{ flex: 1 }}><Text style={styles.profileName}>حساب المعاينة</Text><Text style={styles.profileNumber}>غير مرتبط برقم أو بريد</Text></View><Pressable onPress={() => setNotice("تعديل الملف الشخصي غير محفوظ في هذه المعاينة.")}><Ionicons name="create-outline" size={21} color={C.brand} /></Pressable></View>
          {[
            ["person-outline", "الحساب", "الخصوصية والبيانات"],
            ["lock-closed-outline", "الخصوصية", "آخر ظهور، الصورة، والحظر"],
            ["shield-checkmark-outline", "الأمان", "مراجعة إعدادات الحماية"],
            ["notifications-outline", "الإشعارات", "الأصوات والاهتزاز"],
            ["help-circle-outline", "المساعدة", "معلومات التطبيق والدعم"],
          ].map(([icon, title, subtitle]) => <Pressable key={title} style={styles.settingRow} onPress={() => setNotice(`${title}: هذه الخيارات للعرض فقط حاليًا.`)}><View style={styles.settingIcon}><Ionicons name={icon as never} size={20} color={C.brand} /></View><View style={styles.chatRowBody}><Text style={styles.chatName}>{title}</Text><Text style={styles.chatPreview}>{subtitle}</Text></View><Ionicons name="chevron-back" size={18} color="#A1AEA9" /></Pressable>)}
          <View style={styles.securityCard}><Ionicons name="information-circle-outline" size={20} color={C.gold} /><View style={{ flex: 1 }}><Text style={styles.securityTitle}>التشفير الطرفي غير مفعّل</Text><Text style={styles.securityBody}>لا ترسل معلومات خاصة. يتطلب التطبيق ربط تسجيل حقيقي وتنفيذ حماية الرسائل قبل الإطلاق.</Text></View></View>
          {notice ? <Text style={styles.inlineNotice}>{notice}</Text> : null}
          <Pressable style={styles.logoutButton} onPress={() => { setInDemo(false); setOtpStep(false); setOtp(""); setActiveChat(null); }}><Ionicons name="log-out-outline" size={19} color={C.danger} /><Text style={styles.logoutText}>الخروج من المعاينة</Text></Pressable>
        </ScrollView>
      ) : null}

      <View style={styles.bottomNav}>
        {([
          ["chats", "chatbubbles-outline", "المحادثات"],
          ["statuses", "radio-button-on-outline", "الحالات"],
          ["contacts", "people-outline", "الأسماء"],
          ["settings", "settings-outline", "الإعدادات"],
        ] as [Tab, keyof typeof Ionicons.glyphMap, string][]).map(([key, icon, label]) => (
          <Pressable key={key} onPress={() => { setActiveChat(null); setTab(key); setNotice(""); }} style={styles.navItem}>
            <View style={[styles.navIconWrap, tab === key && styles.navIconActive]}><Ionicons name={icon} size={21} color={tab === key ? C.brand : C.muted} /></View>
            <Text style={[styles.navLabel, tab === key && styles.navLabelActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.canvas },
  authScroll: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 22, paddingTop: 20, paddingBottom: 20 },
  authTop: { alignItems: "center", marginBottom: 24 },
  markWrap: { overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: C.pale },
  markFallback: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  brandTitle: { color: C.ink, fontSize: 25, fontWeight: "800", marginTop: 14, writingDirection: "rtl" },
  brandSubtitle: { color: C.muted, fontSize: 14, marginTop: 5, writingDirection: "rtl" },
  authCard: { backgroundColor: C.white, borderRadius: 26, padding: 21, borderWidth: 1, borderColor: C.line, shadowColor: "#18372F", shadowOpacity: 0.05, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 2 },
  cardTitle: { fontSize: 22, fontWeight: "800", color: C.ink, textAlign: "right", writingDirection: "rtl" },
  cardSubtitle: { color: C.muted, fontSize: 13, lineHeight: 21, textAlign: "right", marginTop: 8, marginBottom: 20, writingDirection: "rtl" },
  segment: { flexDirection: "row-reverse", backgroundColor: C.canvas, borderRadius: 14, padding: 4, marginBottom: 20 },
  segmentButton: { flex: 1, alignItems: "center", paddingVertical: 11, borderRadius: 11 },
  segmentActive: { backgroundColor: C.white, shadowColor: "#18372F", shadowOpacity: 0.07, shadowRadius: 5, elevation: 1 },
  segmentText: { color: C.muted, fontWeight: "600", fontSize: 13 },
  segmentTextActive: { color: C.brand, fontWeight: "800" },
  inputLabel: { color: C.ink, fontWeight: "700", fontSize: 13, textAlign: "right", marginBottom: 8, writingDirection: "rtl" },
  input: { backgroundColor: "#F8FAF9", borderColor: C.line, borderWidth: 1, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 14, color: C.ink, fontSize: 16, writingDirection: "ltr" },
  otpInput: { fontSize: 24, letterSpacing: 8, marginTop: 5, marginBottom: 14 },
  helper: { color: C.muted, fontSize: 12, marginTop: 7, textAlign: "right", writingDirection: "rtl" },
  primaryButton: { marginTop: 17, backgroundColor: C.brand, borderRadius: 15, minHeight: 52, alignItems: "center", justifyContent: "center", flexDirection: "row-reverse", gap: 9 },
  primaryButtonText: { color: C.white, fontSize: 15, fontWeight: "800" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 18 },
  divider: { flex: 1, height: 1, backgroundColor: C.line },
  dividerText: { color: "#9AA9A3", fontSize: 12 },
  googleButton: { borderWidth: 1, borderColor: C.line, minHeight: 50, borderRadius: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  googleG: { fontWeight: "900", fontSize: 18, color: "#4285F4" },
  googleText: { color: C.ink, fontSize: 14, fontWeight: "700" },
  demoLink: { marginTop: 18, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 5 },
  demoLinkText: { color: C.brand, fontWeight: "700", fontSize: 13 },
  notice: { flexDirection: "row-reverse", alignItems: "center", gap: 8, backgroundColor: C.pale, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11, marginTop: 15 },
  noticeCompact: { marginTop: 0, marginHorizontal: 14, marginBottom: 8, paddingVertical: 8 },
  noticeText: { color: "#426A5F", fontSize: 12, textAlign: "right", flex: 1, lineHeight: 18, writingDirection: "rtl" },
  privacyLine: { color: "#91A099", textAlign: "center", fontSize: 11, marginTop: 13, writingDirection: "rtl" },
  errorText: { color: C.danger, fontSize: 12, marginTop: 10, textAlign: "right", writingDirection: "rtl" },
  previewCode: { alignSelf: "center", flexDirection: "row-reverse", gap: 6, alignItems: "center", backgroundColor: "#FBF5E9", paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20 },
  previewCodeText: { color: "#82632D", fontWeight: "700", fontSize: 12 },
  backLink: { flexDirection: "row-reverse", alignItems: "center", gap: 5, marginBottom: 14, alignSelf: "flex-start" },
  backText: { color: C.brand, fontSize: 12, fontWeight: "700" },
  appHeader: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 17, paddingTop: 8, paddingBottom: 12 },
  headerBrand: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  appTitle: { fontSize: 19, fontWeight: "800", color: C.ink, textAlign: "right", writingDirection: "rtl" },
  appTag: { color: C.muted, fontSize: 11, textAlign: "right", marginTop: 1 },
  headerActions: { flexDirection: "row-reverse", gap: 7 },
  roundIcon: { width: 38, height: 38, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  searchBox: { marginHorizontal: 15, marginTop: 5, height: 44, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  searchInput: { flex: 1, color: C.ink, fontSize: 13, paddingVertical: 0, writingDirection: "rtl" },
  filterRow: { flexDirection: "row-reverse", paddingHorizontal: 15, gap: 8, paddingVertical: 13 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  filterActive: { backgroundColor: C.pale, borderColor: "#C8E0D6" },
  filterText: { color: C.muted, fontSize: 12, fontWeight: "600" },
  filterTextActive: { color: C.brand, fontWeight: "800" },
  listContent: { paddingHorizontal: 15, paddingBottom: 92 },
  sectionTitle: { color: C.ink, fontSize: 17, fontWeight: "800", textAlign: "right", marginTop: 5, marginBottom: 12, writingDirection: "rtl" },
  countText: { fontWeight: "500", color: C.muted, fontSize: 13 },
  chatRow: { flexDirection: "row-reverse", alignItems: "center", minHeight: 76, gap: 12 },
  chatRowBody: { flex: 1, borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 13 },
  rowTop: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 12 },
  rowBottom: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 5 },
  chatName: { color: C.ink, fontWeight: "700", fontSize: 14, textAlign: "right", writingDirection: "rtl" },
  timeText: { color: C.muted, fontSize: 10 },
  chatPreview: { color: C.muted, fontSize: 12, flex: 1, textAlign: "right", writingDirection: "rtl" },
  avatar: { alignItems: "center", justifyContent: "center" },
  avatarText: { color: C.ink, fontWeight: "800" },
  onlineDot: { position: "absolute", bottom: 1, left: 2, width: 12, height: 12, borderRadius: 7, backgroundColor: "#53B987", borderWidth: 2, borderColor: C.white },
  unreadBadge: { minWidth: 21, height: 21, borderRadius: 11, backgroundColor: C.brand, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 },
  unreadText: { color: C.white, fontSize: 10, fontWeight: "800" },
  securityCard: { flexDirection: "row-reverse", gap: 10, alignItems: "flex-start", marginTop: 18, backgroundColor: C.white, borderRadius: 16, padding: 13, borderWidth: 1, borderColor: C.line },
  securityTitle: { fontSize: 13, fontWeight: "800", color: C.ink, textAlign: "right", writingDirection: "rtl" },
  securityBody: { color: C.muted, fontSize: 11, lineHeight: 17, textAlign: "right", marginTop: 3, writingDirection: "rtl" },
  emptyText: { color: C.muted, textAlign: "center", padding: 25, writingDirection: "rtl" },
  fab: { position: "absolute", right: 19, bottom: 80, backgroundColor: C.brand, width: 54, height: 54, borderRadius: 18, alignItems: "center", justifyContent: "center", elevation: 4, shadowColor: C.ink, shadowOpacity: 0.16, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  bottomNav: { height: 70, backgroundColor: C.white, borderTopColor: C.line, borderTopWidth: 1, flexDirection: "row-reverse", justifyContent: "space-around", alignItems: "center", paddingBottom: 4 },
  navItem: { alignItems: "center", justifyContent: "center", minWidth: 69, gap: 2 },
  navIconWrap: { width: 40, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  navIconActive: { backgroundColor: C.pale },
  navLabel: { color: C.muted, fontSize: 10, fontWeight: "500" },
  navLabelActive: { color: C.brand, fontWeight: "800" },
  pageContent: { paddingHorizontal: 17, paddingTop: 7, paddingBottom: 30 },
  statusRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, minHeight: 77 },
  statusAdd: { borderRadius: 30, borderWidth: 1, borderColor: C.line, padding: 2 },
  subSection: { color: C.muted, fontSize: 12, fontWeight: "700", textAlign: "right", marginVertical: 14, writingDirection: "rtl" },
  storyRing: { width: 58, height: 58, borderRadius: 30, borderWidth: 2, borderColor: C.gold, alignItems: "center", justifyContent: "center" },
  storySeen: { borderColor: "#C6D3CE" },
  inlineNotice: { color: C.brand, textAlign: "right", marginTop: 12, fontSize: 12, writingDirection: "rtl" },
  mutedIntro: { color: C.muted, fontSize: 12, textAlign: "right", marginBottom: 12, writingDirection: "rtl" },
  contactRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, minHeight: 76 },
  profileCard: { flexDirection: "row-reverse", alignItems: "center", gap: 13, backgroundColor: C.white, padding: 15, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: C.line },
  profileName: { fontWeight: "800", color: C.ink, fontSize: 15, textAlign: "right", writingDirection: "rtl" },
  profileNumber: { color: C.muted, fontSize: 11, marginTop: 4, textAlign: "right", writingDirection: "rtl" },
  settingRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, minHeight: 67 },
  settingIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.pale, alignItems: "center", justifyContent: "center" },
  logoutButton: { marginTop: 20, borderWidth: 1, borderColor: "#EFD6D4", backgroundColor: "#FFF9F8", padding: 13, borderRadius: 14, flexDirection: "row-reverse", justifyContent: "center", alignItems: "center", gap: 7 },
  logoutText: { color: C.danger, fontSize: 13, fontWeight: "700" },
  chatHeader: { flexDirection: "row-reverse", alignItems: "center", gap: 9, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.line },
  headerIcon: { width: 34, alignItems: "center", justifyContent: "center" },
  chatHeaderInfo: { flex: 1 },
  chatHeaderName: { color: C.ink, fontWeight: "800", fontSize: 14, textAlign: "right", writingDirection: "rtl" },
  chatHeaderStatus: { color: C.muted, fontSize: 10, textAlign: "right", marginTop: 3 },
  messageList: { padding: 15, gap: 10, flexGrow: 1, backgroundColor: "#F3F7F4" },
  datePill: { alignSelf: "center", backgroundColor: C.white, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, marginBottom: 8 },
  datePillText: { color: C.muted, fontSize: 10 },
  messageBubble: { maxWidth: "83%", paddingHorizontal: 13, paddingTop: 9, paddingBottom: 7, borderRadius: 16 },
  myBubble: { alignSelf: "flex-end", backgroundColor: "#D9EEE4", borderTopRightRadius: 5 },
  theirBubble: { alignSelf: "flex-start", backgroundColor: C.white, borderTopLeftRadius: 5 },
  messageText: { color: C.ink, fontSize: 14, lineHeight: 21, textAlign: "right", writingDirection: "rtl" },
  messageTime: { color: "#7F938A", fontSize: 9, textAlign: "left", marginTop: 4 },
  composerRow: { flexDirection: "row-reverse", alignItems: "flex-end", gap: 8, paddingHorizontal: 10, paddingVertical: 9, backgroundColor: C.canvas },
  composerAttach: { height: 43, width: 34, alignItems: "center", justifyContent: "center" },
  composerInput: { flex: 1, maxHeight: 100, minHeight: 43, backgroundColor: C.white, borderRadius: 18, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 9, color: C.ink, borderWidth: 1, borderColor: C.line, fontSize: 14, writingDirection: "rtl" },
  sendButton: { width: 42, height: 42, backgroundColor: C.brand, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  sendButtonIdle: { backgroundColor: "#8FB5A8" },
});
