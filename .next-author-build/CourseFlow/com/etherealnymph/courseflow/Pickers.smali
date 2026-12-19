.class public abstract Lcom/etherealnymph/courseflow/Pickers;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field private static final DAYS:[Ljava/lang/String;

.field private static final FONTS:[Ljava/lang/String;

.field private static final SCALES:[F

.field private static final SIZES:[Ljava/lang/String;

.field private static final WIDTHS:[I


# direct methods
.method public static synthetic $r8$lambda$1jZBIa2WTgFCcTu7Hee20wMEGjo(Lcom/etherealnymph/courseflow/Store$Course;ILcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;)V
    .registers 7

    .line 349
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v0, p1}, Ljava/util/ArrayList;->remove(I)Ljava/lang/Object;

    .line 350
    invoke-static {p2, p3, p4, p5, p0}, Lcom/etherealnymph/courseflow/Pickers;->renderSessions(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V

    .line 351
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result p0

    if-eqz p0, :cond_27

    .line 352
    iget p0, p3, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string p1, "\u8fd8\u6ca1\u6709\u5b89\u6392\u3002\u70b9\u300c\u6dfb\u52a0\u300d\u9009\u62e9\u661f\u671f\u4e0e\u65f6\u95f4\u6bb5\u3002"

    const/high16 p3, 0x41400000    # 12.0f

    const/4 p4, 0x0

    invoke-static {p2, p1, p3, p0, p4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p0

    const/high16 p1, 0x41000000    # 8.0f

    .line 353
    invoke-static {p2, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    invoke-virtual {p0, p4, p1, p4, p4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 354
    invoke-virtual {p5, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_27
    return-void
.end method

.method public static synthetic $r8$lambda$DsfkH1pW4INp-HoQTfl7jgM-zZU(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;Lcom/etherealnymph/courseflow/Store$Session;)V
    .registers 7

    .line 239
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :cond_6
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1e

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Session;

    .line 240
    invoke-static {p1, v1, p4}, Lcom/etherealnymph/courseflow/Pickers;->sessionsOverlap(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Session;)Z

    move-result v1

    if-eqz v1, :cond_6

    const-string p0, "\u8fd9\u4e2a\u65f6\u95f4\u5df2\u7ecf\u6709\u5b89\u6392\u4e86"

    .line 241
    invoke-static {p2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_26

    .line 245
    :cond_1e
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {p0, p4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 246
    invoke-interface {p3}, Ljava/lang/Runnable;->run()V

    :goto_26
    return-void
.end method

.method public static synthetic $r8$lambda$GN1g-co-tEfgm4s1RHg0ZRpRfbc(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;)V
    .registers 3

    .line 620
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/courseflow/Pickers;->openSlotEditor(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;)V

    return-void
.end method

.method public static synthetic $r8$lambda$JnuI1cjdoH6WfNS6fNhshmnGY6o(I[ILcom/etherealnymph/courseflow/MainActivity;[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;)V
    .registers 7

    const/4 v0, 0x0

    .line 501
    aget p1, p1, v0

    if-ge p0, p1, :cond_b

    const-string p0, "\u7ed3\u675f\u8282\u6b21\u4e0d\u80fd\u65e9\u4e8e\u5f00\u59cb\u8282\u6b21"

    .line 502
    invoke-static {p2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_10

    .line 505
    :cond_b
    aput p0, p3, v0

    .line 506
    invoke-static {p4, p0, p5, p2}, Lcom/etherealnymph/courseflow/Pickers;->paintChips([Landroid/widget/TextView;ILcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;)V

    :goto_10
    return-void
.end method

.method public static synthetic $r8$lambda$NWzIO5_q_DRy0Fwb8jbTSZro9s4(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Vault;)V
    .registers 9

    const/4 v0, 0x0

    .line 361
    :goto_1
    iget-object v1, p4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v1

    if-ge v0, v1, :cond_22

    if-eq v0, p0, :cond_1f

    .line 362
    iget-object v1, p4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v1, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Session;

    invoke-static {p6, v1, p5}, Lcom/etherealnymph/courseflow/Pickers;->sessionsOverlap(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Session;)Z

    move-result v1

    if-eqz v1, :cond_1f

    const-string p0, "\u8fd9\u4e2a\u65f6\u95f4\u5df2\u7ecf\u6709\u5b89\u6392\u4e86"

    .line 363
    invoke-static {p2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_2a

    :cond_1f
    add-int/lit8 v0, v0, 0x1

    goto :goto_1

    .line 367
    :cond_22
    iget-object v0, p4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v0, p0, p5}, Ljava/util/ArrayList;->set(ILjava/lang/Object;)Ljava/lang/Object;

    .line 368
    invoke-static {p2, p3, p6, p1, p4}, Lcom/etherealnymph/courseflow/Pickers;->renderSessions(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V

    :goto_2a
    return-void
.end method

.method public static synthetic $r8$lambda$gFqotSUwZuJcw3pige9GxUmcPKE(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Course;Ljava/lang/Runnable;)V
    .registers 6

    .line 238
    new-instance v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;

    invoke-direct {v0, p3, p2, p0, p4}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;)V

    const/4 p3, 0x0

    invoke-static {p0, p1, p2, p3, v0}, Lcom/etherealnymph/courseflow/Pickers;->openSessionPicker(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;)V

    return-void
.end method

.method public static synthetic $r8$lambda$gX0yhDPvqgMX-9ClUt_23S_E0Oc(Lcom/etherealnymph/courseflow/Store$Course;ILcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Landroid/widget/LinearLayout;)V
    .registers 5

    .line 300
    iput p1, p0, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 301
    invoke-static {p2, p3, p4, p0}, Lcom/etherealnymph/courseflow/Pickers;->renderSwatches(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V

    return-void
.end method

.method public static synthetic $r8$lambda$lbMYIcdcHu5c0fQZwZ09mW1x51E(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Course;ILandroid/widget/LinearLayout;)V
    .registers 15

    .line 360
    new-instance v7, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;

    move-object v0, v7

    move v1, p5

    move-object v2, p6

    move-object v3, p0

    move-object v4, p1

    move-object v5, p4

    move-object v6, p2

    invoke-direct/range {v0 .. v6}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda7;-><init>(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;)V

    invoke-static {p0, p1, p2, p3, v7}, Lcom/etherealnymph/courseflow/Pickers;->openSessionPicker(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;)V

    return-void
.end method

.method public static synthetic $r8$lambda$pF6l2vteDgBgXYgPmS9yd-8dj4o([II[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;[Landroid/widget/TextView;)V
    .registers 9

    const/4 v0, 0x0

    .line 512
    aput p1, p0, v0

    .line 513
    aget v1, p2, v0

    if-ge v1, p1, :cond_9

    aput p1, p2, v0

    .line 514
    :cond_9
    aget p0, p0, v0

    invoke-static {p3, p0, p4, p5}, Lcom/etherealnymph/courseflow/Pickers;->paintChips([Landroid/widget/TextView;ILcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;)V

    .line 515
    aget p0, p2, v0

    invoke-static {p6, p0, p4, p5}, Lcom/etherealnymph/courseflow/Pickers;->paintChips([Landroid/widget/TextView;ILcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$pQ-wM41ZKWxqp_0bZsbVcFEbSUc(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 3

    const/4 v0, 0x0

    .line 635
    invoke-static {p0, p1, v0}, Lcom/etherealnymph/courseflow/Pickers;->openSlotEditor(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;)V

    return-void
.end method

.method public static synthetic $r8$lambda$tThpg1L7nb3B6npaPr8B1tNaN0k(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V
    .registers 6

    .line 230
    invoke-static {p0, p1, p2, p3, p4}, Lcom/etherealnymph/courseflow/Pickers;->renderSessions(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V

    .line 231
    iget-object p2, p4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {p2}, Ljava/util/ArrayList;->isEmpty()Z

    move-result p2

    if-eqz p2, :cond_22

    .line 232
    iget p1, p1, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string p2, "\u8fd8\u6ca1\u6709\u5b89\u6392\u3002\u70b9\u300c\u6dfb\u52a0\u300d\u9009\u62e9\u661f\u671f\u4e0e\u65f6\u95f4\u6bb5\u3002"

    const/high16 p4, 0x41400000    # 12.0f

    const/4 v0, 0x0

    invoke-static {p0, p2, p4, p1, v0}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    const/high16 p2, 0x41000000    # 8.0f

    .line 233
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    invoke-virtual {p1, v0, p0, v0, v0}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 234
    invoke-virtual {p3, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_22
    return-void
.end method

.method static synthetic constructor <clinit>()V
    .registers 32

    const-string v0, "\u5927 \u00b7 115%"

    const-string v1, "\u7279\u5927 \u00b7 130%"

    const-string v2, "\u8ddf\u968f\u7cfb\u7edf"

    const-string v3, "\u5c0f \u00b7 90%"

    .line 21
    filled-new-array {v2, v3, v0, v1}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Pickers;->FONTS:[Ljava/lang/String;

    const-string v0, "\u6807\u51c6 \u00b7 480 dp"

    const-string v1, "\u5bbd\u5c4f \u00b7 720 dp"

    const-string v2, "\u81ea\u9002\u5e94"

    const-string v3, "\u7d27\u51d1 \u00b7 360 dp"

    .line 22
    filled-new-array {v2, v3, v0, v1}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Pickers;->SIZES:[Ljava/lang/String;

    const/16 v0, 0x1e0

    const/16 v1, 0x2d0

    const/4 v2, 0x0

    const/16 v3, 0x168

    .line 23
    filled-new-array {v2, v3, v0, v1}, [I

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Pickers;->WIDTHS:[I

    const/4 v0, 0x4

    new-array v0, v0, [F

    .line 24
    fill-array-data v0, :array_76

    sput-object v0, Lcom/etherealnymph/courseflow/Pickers;->SCALES:[F

    const-string v1, ""

    const-string v2, "\u521d\u4e00"

    const-string v3, "\u521d\u4e8c"

    const-string v4, "\u521d\u4e09"

    const-string v5, "\u521d\u56db"

    const-string v6, "\u521d\u4e94"

    const-string v7, "\u521d\u516d"

    const-string v8, "\u521d\u4e03"

    const-string v9, "\u521d\u516b"

    const-string v10, "\u521d\u4e5d"

    const-string v11, "\u521d\u5341"

    const-string v12, "\u5341\u4e00"

    const-string v13, "\u5341\u4e8c"

    const-string v14, "\u5341\u4e09"

    const-string v15, "\u5341\u56db"

    const-string v16, "\u5341\u4e94"

    const-string v17, "\u5341\u516d"

    const-string v18, "\u5341\u4e03"

    const-string v19, "\u5341\u516b"

    const-string v20, "\u5341\u4e5d"

    const-string v21, "\u4e8c\u5341"

    const-string v22, "\u5eff\u4e00"

    const-string v23, "\u5eff\u4e8c"

    const-string v24, "\u5eff\u4e09"

    const-string v25, "\u5eff\u56db"

    const-string v26, "\u5eff\u4e94"

    const-string v27, "\u5eff\u516d"

    const-string v28, "\u5eff\u4e03"

    const-string v29, "\u5eff\u516b"

    const-string v30, "\u5eff\u4e5d"

    const-string v31, "\u4e09\u5341"

    .line 11
    filled-new-array/range {v1 .. v31}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Pickers;->DAYS:[Ljava/lang/String;

    return-void

    :array_76
    .array-data 4
        0x3f800000    # 1.0f
        0x3f666666    # 0.9f
        0x3f933333    # 1.15f
        0x3fa66666    # 1.3f
    .end array-data
.end method

.method private static alarmIntent(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;I)Landroid/app/PendingIntent;
    .registers 7

    .line 236
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/courseflow/TodoAlarmReceiver;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v1, "courseflow.ACTION_TODO_ALARM"

    .line 237
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "todo_id"

    .line 238
    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "reminder_kind"

    .line 239
    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 240
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v2, ":"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setIdentifier(Ljava/lang/String;)Landroid/content/Intent;

    .line 241
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result p1

    const/high16 p2, 0x4000000

    or-int/2addr p2, p3

    invoke-static {p0, p1, v0, p2}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p0

    return-object p0
.end method

.method static apply(Landroid/app/Activity;)V
    .registers 5

    .line 38
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    const-string v1, "dark"

    .line 39
    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    const/4 v2, 0x2

    if-eqz v1, :cond_17

    move v0, v2

    goto :goto_22

    :cond_17
    const-string v1, "light"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_21

    const/4 v0, 0x1

    goto :goto_22

    :cond_21
    const/4 v0, 0x0

    .line 40
    :goto_22
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v1

    const-string v3, "font"

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Pickers;->option(Landroid/content/Context;Ljava/lang/String;)I

    move-result v1

    if-nez v0, :cond_31

    if-nez v1, :cond_31

    return-void

    .line 42
    :cond_31
    new-instance v3, Landroid/content/res/Configuration;

    invoke-direct {v3}, Landroid/content/res/Configuration;-><init>()V

    if-eqz v0, :cond_41

    if-ne v0, v2, :cond_3d

    const/16 v0, 0x20

    goto :goto_3f

    :cond_3d
    const/16 v0, 0x10

    .line 44
    :goto_3f
    iput v0, v3, Landroid/content/res/Configuration;->uiMode:I

    :cond_41
    if-eqz v1, :cond_58

    .line 45
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    .line 46
    invoke-virtual {v0}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v0

    iget v0, v0, Landroid/content/res/Configuration;->fontScale:F

    sget-object v2, Lcom/etherealnymph/courseflow/Pickers;->SCALES:[F

    aget v1, v2, v1

    mul-float/2addr v0, v1

    iput v0, v3, Landroid/content/res/Configuration;->fontScale:F

    .line 47
    :cond_58
    invoke-virtual {p0, v3}, Landroid/view/ContextThemeWrapper;->applyOverrideConfiguration(Landroid/content/res/Configuration;)V

    return-void
.end method

.method public static canPostNotifications(Landroid/content/Context;)Z
    .registers 4

    .line 58
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x21

    const/4 v2, 0x0

    if-lt v0, v1, :cond_10

    const-string v0, "android.permission.POST_NOTIFICATIONS"

    .line 59
    invoke-virtual {p0, v0}, Landroid/content/Context;->checkSelfPermission(Ljava/lang/String;)I

    move-result v0

    if-eqz v0, :cond_10

    return v2

    :cond_10
    const-string v0, "notification"

    .line 64
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/NotificationManager;

    if-eqz p0, :cond_20

    .line 65
    invoke-virtual {p0}, Landroid/app/NotificationManager;->areNotificationsEnabled()Z

    move-result p0

    if-eqz p0, :cond_21

    :cond_20
    const/4 v2, 0x1

    :cond_21
    return v2
.end method

.method public static canScheduleExact(Landroid/content/Context;)Z
    .registers 4

    .line 69
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1f

    const/4 v2, 0x1

    if-lt v0, v1, :cond_19

    const-string v0, "alarm"

    .line 70
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/AlarmManager;

    if-eqz p0, :cond_18

    .line 71
    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScheduler$$ExternalSyntheticApiModelOutline0;->m(Landroid/app/AlarmManager;)Z

    move-result p0

    if-eqz p0, :cond_18

    goto :goto_19

    :cond_18
    const/4 v2, 0x0

    :cond_19
    :goto_19
    return v2
.end method

.method public static cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V
    .registers 4

    if-nez p1, :cond_3

    return-void

    .line 118
    :cond_3
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    const/4 v1, -0x1

    .line 211
    invoke-static {p0, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->pending(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object v0

    if-nez v0, :cond_d

    goto :goto_1d

    .line 213
    :cond_d
    const-class v1, Landroid/app/AlarmManager;

    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/app/AlarmManager;

    if-eqz v1, :cond_1a

    .line 214
    invoke-virtual {v1, v0}, Landroid/app/AlarmManager;->cancel(Landroid/app/PendingIntent;)V

    .line 215
    :cond_1a
    invoke-virtual {v0}, Landroid/app/PendingIntent;->cancel()V

    .line 119
    :goto_1d
    const-class v0, Landroid/app/NotificationManager;

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/NotificationManager;

    if-eqz v0, :cond_30

    .line 120
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result p1

    invoke-virtual {v0, p1}, Landroid/app/NotificationManager;->cancel(I)V

    .line 121
    :cond_30
    sget p1, Lcom/etherealnymph/courseflow/AlarmRingService;->$r8$clinit:I

    .line 71
    :try_start_32
    new-instance p1, Landroid/content/Intent;

    const-class v0, Lcom/etherealnymph/courseflow/AlarmRingService;

    invoke-direct {p1, p0, v0}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    invoke-virtual {p0, p1}, Landroid/content/Context;->stopService(Landroid/content/Intent;)Z
    :try_end_3c
    .catch Ljava/lang/Exception; {:try_start_32 .. :try_end_3c} :catch_3c

    :catch_3c
    return-void
.end method

.method public static cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 7

    if-nez p1, :cond_3

    return-void

    :cond_3
    const-string v0, "start"

    .line 124
    invoke-static {p0, p1, v0}, Lcom/etherealnymph/courseflow/Pickers;->cancelAlarm(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V

    const-string v1, "due"

    .line 125
    invoke-static {p0, p1, v1}, Lcom/etherealnymph/courseflow/Pickers;->cancelAlarm(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V

    const-string v2, "advance"

    .line 126
    invoke-static {p0, p1, v2}, Lcom/etherealnymph/courseflow/Pickers;->cancelAlarm(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V

    const-string v3, "notification"

    .line 127
    invoke-virtual {p0, v3}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/NotificationManager;

    if-eqz p0, :cond_64

    .line 129
    iget-object v3, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result v0

    invoke-virtual {p0, v0}, Landroid/app/NotificationManager;->cancel(I)V

    .line 130
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result v0

    invoke-virtual {p0, v0}, Landroid/app/NotificationManager;->cancel(I)V

    .line 131
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result p1

    invoke-virtual {p0, p1}, Landroid/app/NotificationManager;->cancel(I)V

    :cond_64
    return-void
.end method

.method private static cancelAlarm(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V
    .registers 5

    const-string v0, "alarm"

    .line 136
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/AlarmManager;

    if-nez v0, :cond_b

    return-void

    .line 138
    :cond_b
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    const/high16 v1, 0x20000000

    invoke-static {p0, p1, p2, v1}, Lcom/etherealnymph/courseflow/Pickers;->alarmIntent(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object p0

    if-eqz p0, :cond_1b

    .line 140
    invoke-virtual {v0, p0}, Landroid/app/AlarmManager;->cancel(Landroid/app/PendingIntent;)V

    .line 141
    invoke-virtual {p0}, Landroid/app/PendingIntent;->cancel()V

    :cond_1b
    return-void
.end method

.method static code(Ljava/lang/String;)I
    .registers 2

    if-nez p0, :cond_4

    const/4 p0, 0x7

    goto :goto_8

    .line 230
    :cond_4
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    move-result p0

    :goto_8
    const v0, 0x7fffffff

    and-int/2addr p0, v0

    const v0, 0x713fb300

    .line 231
    rem-int/2addr p0, v0

    add-int/lit8 p0, p0, 0x1

    return p0
.end method

.method public static copyImage(Landroid/content/Context;Landroid/net/Uri;)Lcom/etherealnymph/courseflow/Store$Attachment;
    .registers 11

    .line 32
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, p1}, Landroid/content/ContentResolver;->getType(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_12

    const-string v1, "image/"

    .line 33
    invoke-virtual {v0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_14

    :cond_12
    const-string v0, "image/jpeg"

    .line 34
    :cond_14
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->displayName(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v1

    if-eqz v1, :cond_20

    .line 35
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_22

    :cond_20
    const-string v1, "\u56fe\u7247"

    .line 36
    :cond_22
    invoke-static {}, Landroid/webkit/MimeTypeMap;->getSingleton()Landroid/webkit/MimeTypeMap;

    move-result-object v2

    invoke-virtual {v2, v0}, Landroid/webkit/MimeTypeMap;->getExtensionFromMimeType(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    if-nez v2, :cond_2e

    const-string v2, "jpg"

    .line 38
    :cond_2e
    new-instance v3, Ljava/io/File;

    .line 23
    new-instance v4, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v5

    const-string v6, "attachments"

    invoke-direct {v4, v5, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 24
    invoke-virtual {v4}, Ljava/io/File;->exists()Z

    move-result v5

    if-nez v5, :cond_44

    .line 26
    invoke-virtual {v4}, Ljava/io/File;->mkdirs()Z

    .line 38
    :cond_44
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v5

    new-instance v7, Ljava/lang/StringBuilder;

    const-string v8, "img_"

    invoke-direct {v7, v8}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v7, v5, v6}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v5, "."

    invoke-virtual {v7, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-direct {v3, v4, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 104
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p0

    .line 105
    invoke-virtual {p0, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object p0

    .line 106
    :try_start_69
    new-instance p1, Ljava/io/FileOutputStream;

    invoke-direct {p1, v3}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_6e
    .catchall {:try_start_69 .. :try_end_6e} :catchall_bd

    if-eqz p0, :cond_ab

    const/16 v2, 0x2000

    :try_start_72
    new-array v2, v2, [B

    .line 110
    :goto_74
    invoke-virtual {p0, v2}, Ljava/io/InputStream;->read([B)I

    move-result v4

    const/4 v5, -0x1

    if-eq v4, v5, :cond_80

    const/4 v5, 0x0

    invoke-virtual {p1, v2, v5, v4}, Ljava/io/FileOutputStream;->write([BII)V

    goto :goto_74

    .line 111
    :cond_80
    invoke-virtual {p1}, Ljava/io/OutputStream;->flush()V
    :try_end_83
    .catchall {:try_start_72 .. :try_end_83} :catchall_b3

    .line 112
    :try_start_83
    invoke-virtual {p1}, Ljava/io/FileOutputStream;->close()V
    :try_end_86
    .catchall {:try_start_83 .. :try_end_86} :catchall_bd

    invoke-virtual {p0}, Ljava/io/InputStream;->close()V

    .line 40
    new-instance p0, Lcom/etherealnymph/courseflow/Store$Attachment;

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/Store$Attachment;-><init>()V

    const-string p1, "att"

    .line 41
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    const-string p1, "image"

    .line 42
    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    .line 43
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    .line 44
    invoke-virtual {v3}, Ljava/io/File;->getAbsolutePath()Ljava/lang/String;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    .line 45
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    .line 46
    invoke-virtual {v3}, Ljava/io/File;->length()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->size:J

    return-object p0

    .line 107
    :cond_ab
    :try_start_ab
    new-instance v0, Ljava/lang/Exception;

    const-string v1, "\u65e0\u6cd5\u8bfb\u53d6\u56fe\u7247"

    invoke-direct {v0, v1}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_b3
    .catchall {:try_start_ab .. :try_end_b3} :catchall_b3

    :catchall_b3
    move-exception v0

    .line 105
    :try_start_b4
    invoke-virtual {p1}, Ljava/io/FileOutputStream;->close()V
    :try_end_b7
    .catchall {:try_start_b4 .. :try_end_b7} :catchall_b8

    goto :goto_bc

    :catchall_b8
    move-exception p1

    :try_start_b9
    invoke-virtual {v0, p1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_bc
    throw v0
    :try_end_bd
    .catchall {:try_start_b9 .. :try_end_bd} :catchall_bd

    :catchall_bd
    move-exception p1

    if-eqz p0, :cond_c8

    :try_start_c0
    invoke-virtual {p0}, Ljava/io/InputStream;->close()V
    :try_end_c3
    .catchall {:try_start_c0 .. :try_end_c3} :catchall_c4

    goto :goto_c8

    :catchall_c4
    move-exception p0

    invoke-virtual {p1, p0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_c8
    :goto_c8
    throw p1
.end method

.method public static courseDetail(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;Ljava/time/LocalDate;)V
    .registers 20

    move-object/from16 v1, p0

    move-object/from16 v3, p1

    .line 72
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v2

    .line 73
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v4

    .line 74
    new-instance v6, Lcom/etherealnymph/courseflow/Sheet;

    iget-object v0, v3, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    const/4 v5, 0x0

    invoke-direct {v6, v1, v2, v0, v5}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 76
    new-instance v0, Landroid/widget/LinearLayout;

    invoke-direct {v0, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v7, 0x1

    .line 77
    invoke-virtual {v0, v7}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/high16 v8, 0x41800000    # 16.0f

    .line 78
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v0, v9, v10, v11, v8}, Landroid/view/View;->setPadding(IIII)V

    .line 79
    iget v8, v3, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    iget-boolean v9, v2, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz v9, :cond_3c

    const v10, 0x3e99999a    # 0.3f

    goto :goto_3f

    :cond_3c
    const v10, 0x3e2e147b    # 0.17f

    :goto_3f
    iget v11, v2, Lcom/etherealnymph/courseflow/Palette;->surface:I

    invoke-static {v10, v8, v11}, Lcom/etherealnymph/courseflow/Palette;->blend(FII)I

    move-result v8

    const/high16 v10, 0x41900000    # 18.0f

    .line 80
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    int-to-float v10, v10

    .line 79
    invoke-static {v1, v8, v10}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v8

    invoke-virtual {v0, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    if-nez p2, :cond_58

    const-string v8, "\u8bfe\u7a0b\u5b89\u6392"

    goto :goto_6e

    .line 81
    :cond_58
    invoke-static/range {p2 .. p2}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v8

    .line 42
    invoke-virtual/range {p2 .. p2}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v10

    invoke-virtual {v10}, Ljava/time/DayOfWeek;->getValue()I

    move-result v10

    .line 81
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v10

    const-string v11, " \u00b7 "

    .line 0
    invoke-static {v8, v11, v10}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    .line 81
    :goto_6e
    iget v10, v3, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    if-eqz v9, :cond_76

    const v9, 0x3eb33333    # 0.35f

    goto :goto_79

    :cond_76
    const v9, 0x3f0ccccd    # 0.55f

    .line 82
    :goto_79
    iget v11, v2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v9, v10, v11}, Lcom/etherealnymph/courseflow/Palette;->blend(FII)I

    move-result v9

    const/high16 v10, 0x41380000    # 11.5f

    .line 81
    invoke-static {v1, v8, v10, v9, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const v9, 0x3d75c28f    # 0.06f

    .line 83
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setLetterSpacing(F)V

    .line 84
    invoke-virtual {v0, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 85
    iget-object v8, v3, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    const/high16 v9, 0x41b00000    # 22.0f

    invoke-static {v1, v8, v9, v11, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/high16 v9, 0x40a00000    # 5.0f

    .line 86
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/4 v12, 0x0

    invoke-virtual {v8, v12, v9, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 87
    invoke-virtual {v0, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 88
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    const/high16 v9, 0x41000000    # 8.0f

    .line 89
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v8, v12, v9, v12, v12}, Landroid/view/View;->setPadding(IIII)V

    .line 90
    iget-object v9, v3, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    if-eqz v9, :cond_db

    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-nez v9, :cond_db

    .line 91
    iget-object v9, v3, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    iget v13, v3, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    invoke-static {v1, v9, v13, v2}, Lcom/etherealnymph/courseflow/Ui;->pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v9

    .line 92
    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 74
    new-instance v9, Landroid/view/View;

    invoke-direct {v9, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 75
    new-instance v13, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v14, 0x6

    int-to-float v14, v14

    invoke-static {v1, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-direct {v13, v14, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v9, v13}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 93
    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 95
    :cond_db
    iget-object v7, v3, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_e4

    goto :goto_ec

    :cond_e4
    iget-object v5, v3, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v5, v12}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Session;

    .line 96
    :goto_ec
    invoke-static {v3, v5}, Lcom/etherealnymph/courseflow/Store;->effectiveLocation(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v7

    .line 97
    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    const/high16 v13, 0x40800000    # 4.0f

    const/16 v14, 0xe

    iget v15, v2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    if-nez v9, :cond_11a

    const v9, 0x7f030011

    .line 98
    invoke-static {v1, v9, v14, v15}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v9

    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 99
    invoke-static {v1, v7, v10, v15, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    .line 100
    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v10, 0x41200000    # 10.0f

    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v7, v9, v12, v10, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 101
    invoke-virtual {v8, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 103
    :cond_11a
    invoke-static {v3, v5}, Lcom/etherealnymph/courseflow/Store;->teacherLine(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v5

    .line 104
    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-nez v7, :cond_140

    const v7, 0x7f030018

    .line 105
    invoke-static {v1, v7, v14, v15}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v7

    invoke-virtual {v8, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v7, 0x41380000    # 11.5f

    .line 106
    invoke-static {v1, v5, v7, v15, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    const/high16 v7, 0x40800000    # 4.0f

    .line 107
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v5, v7, v12, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 108
    invoke-virtual {v8, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 110
    :cond_140
    invoke-virtual {v0, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 111
    invoke-virtual {v6, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u4e0a\u8bfe\u65f6\u95f4"

    .line 113
    invoke-virtual {v6, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 114
    iget-object v0, v3, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_151
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v5

    if-eqz v5, :cond_2a6

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Session;

    .line 115
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    const/high16 v8, 0x41600000    # 14.0f

    .line 116
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    int-to-float v8, v8

    iget v9, v2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {v1, v9, v8}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v8

    invoke-virtual {v7, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v8, 0x41400000    # 12.0f

    .line 117
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v10, 0x41100000    # 9.0f

    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v7, v9, v13, v14, v10}, Landroid/view/View;->setPadding(IIII)V

    .line 118
    iget v9, v5, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    invoke-static {v9}, Lcom/etherealnymph/courseflow/Dates;->weekShort(I)Ljava/lang/String;

    move-result-object v9

    iget v10, v2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/4 v13, 0x1

    invoke-static {v1, v9, v8, v10, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/16 v9, 0x11

    .line 119
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v9, 0x41200000    # 10.0f

    .line 120
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    int-to-float v9, v9

    iget v10, v2, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    invoke-static {v1, v10, v9}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v9

    invoke-virtual {v8, v9}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v9, 0x41f00000    # 30.0f

    .line 121
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v8, v10}, Landroid/widget/TextView;->setMinWidth(I)V

    .line 122
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 123
    invoke-virtual {v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 124
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    const/high16 v9, 0x41200000    # 10.0f

    .line 125
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v8, v9, v12, v12, v12}, Landroid/view/View;->setPadding(IIII)V

    .line 126
    iget-object v9, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v9, v9, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v10, v5, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {v9, v10}, Lcom/etherealnymph/courseflow/Store;->slotById(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v9

    .line 127
    iget-object v10, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v10, v10, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result v10

    if-ltz v10, :cond_1eb

    .line 128
    iget-object v13, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v13, v13, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v13, v13, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v13, v10}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    goto :goto_1ec

    :cond_1eb
    const/4 v10, 0x0

    :goto_1ec
    if-nez v9, :cond_1f1

    const-string v13, "\u672a\u77e5\u8282\u6b21"

    goto :goto_1f5

    .line 129
    :cond_1f1
    invoke-virtual {v9}, Lcom/etherealnymph/courseflow/Store$TimeSlot;->span()Ljava/lang/String;

    move-result-object v13

    :goto_1f5
    if-eqz v10, :cond_203

    if-eq v10, v9, :cond_203

    .line 130
    invoke-virtual {v10}, Lcom/etherealnymph/courseflow/Store$TimeSlot;->span()Ljava/lang/String;

    move-result-object v9

    const-string v10, " \u2013 "

    .line 0
    invoke-static {v13, v10, v9}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v13

    .line 131
    :cond_203
    iget-object v9, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v9, v9, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {v9, v5}, Lcom/etherealnymph/courseflow/Store;->sessionSlotLabel(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v9

    const-string v10, "  \u00b7  "

    .line 0
    invoke-static {v9, v10, v13}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    const/high16 v13, 0x41480000    # 12.5f

    const/4 v14, 0x1

    .line 131
    invoke-static {v1, v9, v13, v11, v14}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v9

    .line 133
    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 172
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v9

    .line 116
    invoke-static {v9}, Lcom/etherealnymph/courseflow/WeekSpec;->format(Ljava/util/ArrayList;)Ljava/lang/String;

    move-result-object v9

    .line 117
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v13

    if-eqz v13, :cond_22c

    const-string v9, "\u672a\u8bbe\u7f6e\u5468\u6b21"

    goto :goto_232

    :cond_22c
    const-string v13, " \u5468"

    invoke-virtual {v9, v13}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    :goto_232
    const/high16 v13, 0x41280000    # 10.5f

    .line 134
    iget v14, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v1, v9, v13, v14, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v9

    const/high16 v13, 0x40400000    # 3.0f

    .line 135
    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v9, v12, v14, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 136
    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 137
    invoke-static {v3, v5}, Lcom/etherealnymph/courseflow/Store;->effectiveLocation(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v9

    .line 138
    invoke-static {v3, v5}, Lcom/etherealnymph/courseflow/Store;->teacherLine(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v5

    .line 139
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v14

    if-eqz v14, :cond_25a

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v14

    if-nez v14, :cond_288

    .line 140
    :cond_25a
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v14

    const-string v16, ""

    if-eqz v14, :cond_265

    move-object/from16 v14, v16

    goto :goto_266

    :cond_265
    move-object v14, v9

    .line 141
    :goto_266
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-nez v9, :cond_272

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-eqz v9, :cond_274

    :cond_272
    move-object/from16 v10, v16

    .line 0
    :cond_274
    invoke-static {v14, v10, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const/high16 v9, 0x41200000    # 10.0f

    .line 140
    invoke-static {v1, v5, v9, v15, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    .line 143
    invoke-static {v1, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v5, v12, v9, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 144
    invoke-virtual {v8, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 146
    :cond_288
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v9, -0x2

    const/high16 v10, 0x3f800000    # 1.0f

    invoke-direct {v5, v12, v9, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v7, v8, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 147
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x1

    invoke-direct {v5, v8, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v8, 0x40c00000    # 6.0f

    .line 149
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    iput v8, v5, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 150
    invoke-virtual {v6, v7, v5}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/widget/LinearLayout;Landroid/widget/LinearLayout$LayoutParams;)V

    goto/16 :goto_151

    :cond_2a6
    const-string v0, "\u7f16\u8f91\u8bfe\u7a0b"

    .line 153
    invoke-static {v1, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v7

    .line 154
    new-instance v0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    invoke-direct {v0, v6, v1, v3}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;)V

    invoke-virtual {v7, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const-string v0, "\u5220\u9664"

    .line 158
    invoke-static {v1, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->dangerButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v8

    .line 159
    new-instance v9, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;

    move-object v0, v9

    move-object/from16 v1, p0

    move-object/from16 v3, p1

    move-object v5, v6

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v8, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 167
    invoke-virtual {v6, v8, v7}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    .line 168
    invoke-virtual {v6}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static date(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Pickers$OnDate;)V
    .registers 11

    .line 30
    iget-boolean p1, p1, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz p1, :cond_8

    const p1, 0x1030226

    goto :goto_b

    :cond_8
    const p1, 0x103023a

    :goto_b
    move v2, p1

    .line 33
    new-instance p1, Landroid/app/DatePickerDialog;

    new-instance v3, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda1;

    invoke-direct {v3, p3}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/Pickers$OnDate;)V

    .line 35
    invoke-virtual {p2}, Ljava/time/LocalDate;->getYear()I

    move-result v4

    invoke-virtual {p2}, Ljava/time/LocalDate;->getMonthValue()I

    move-result p3

    add-int/lit8 v5, p3, -0x1

    invoke-virtual {p2}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result v6

    move-object v0, p1

    move-object v1, p0

    invoke-direct/range {v0 .. v6}, Landroid/app/DatePickerDialog;-><init>(Landroid/content/Context;ILandroid/app/DatePickerDialog$OnDateSetListener;III)V

    const-string p0, "\u9009\u62e9\u65e5\u671f"

    .line 36
    invoke-virtual {p1, p0}, Landroid/app/Dialog;->setTitle(Ljava/lang/CharSequence;)V

    .line 37
    invoke-virtual {p1}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object p0

    const p2, 0x3ee66666    # 0.45f

    invoke-virtual {p0, p2}, Landroid/view/Window;->setDimAmount(F)V

    .line 38
    invoke-virtual {p1}, Landroid/app/Dialog;->show()V

    return-void
.end method

.method public static dayLabel(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 4

    .line 21
    :try_start_0
    new-instance v0, Landroid/icu/util/ChineseCalendar;

    invoke-direct {v0}, Landroid/icu/util/ChineseCalendar;-><init>()V

    const/16 v1, 0xc

    const/4 v2, 0x0

    .line 22
    invoke-virtual {p0, v1, v2}, Ljava/time/LocalDate;->atTime(II)Ljava/time/LocalDateTime;

    move-result-object p0

    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v1

    invoke-virtual {p0, v1}, Ljava/time/LocalDateTime;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object p0

    .line 23
    invoke-interface {p0}, Ljava/time/chrono/ChronoZonedDateTime;->toInstant()Ljava/time/Instant;

    move-result-object p0

    invoke-virtual {p0}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide v1

    .line 22
    invoke-virtual {v0, v1, v2}, Landroid/icu/util/Calendar;->setTimeInMillis(J)V

    const/4 p0, 0x5

    .line 24
    invoke-virtual {v0, p0}, Landroid/icu/util/Calendar;->get(I)I

    move-result p0

    const/4 v0, 0x1

    if-lt p0, v0, :cond_31

    .line 25
    sget-object v0, Lcom/etherealnymph/courseflow/Pickers;->DAYS:[Ljava/lang/String;

    const/16 v1, 0x1f

    if-lt p0, v1, :cond_2e

    goto :goto_31

    .line 26
    :cond_2e
    aget-object p0, v0, p0
    :try_end_30
    .catchall {:try_start_0 .. :try_end_30} :catchall_31

    return-object p0

    :catchall_31
    :cond_31
    :goto_31
    const-string p0, ""

    return-object p0
.end method

.method public static decodeImage(IILjava/lang/String;)Landroid/graphics/Bitmap;
    .registers 7

    const/4 v0, 0x0

    if-eqz p2, :cond_38

    .line 67
    invoke-virtual {p2}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_a

    goto :goto_38

    .line 68
    :cond_a
    new-instance v1, Landroid/graphics/BitmapFactory$Options;

    invoke-direct {v1}, Landroid/graphics/BitmapFactory$Options;-><init>()V

    const/4 v2, 0x1

    .line 69
    iput-boolean v2, v1, Landroid/graphics/BitmapFactory$Options;->inJustDecodeBounds:Z

    .line 70
    invoke-static {p2, v1}, Landroid/graphics/BitmapFactory;->decodeFile(Ljava/lang/String;Landroid/graphics/BitmapFactory$Options;)Landroid/graphics/Bitmap;

    .line 71
    iget v3, v1, Landroid/graphics/BitmapFactory$Options;->outWidth:I

    if-lez v3, :cond_38

    iget v3, v1, Landroid/graphics/BitmapFactory$Options;->outHeight:I

    if-gtz v3, :cond_1e

    goto :goto_38

    .line 73
    :cond_1e
    :goto_1e
    iget v0, v1, Landroid/graphics/BitmapFactory$Options;->outWidth:I

    mul-int/lit8 v3, v2, 0x2

    div-int/2addr v0, v3

    if-lt v0, p0, :cond_2c

    iget v0, v1, Landroid/graphics/BitmapFactory$Options;->outHeight:I

    div-int/2addr v0, v3

    if-lt v0, p1, :cond_2c

    move v2, v3

    goto :goto_1e

    .line 77
    :cond_2c
    new-instance p0, Landroid/graphics/BitmapFactory$Options;

    invoke-direct {p0}, Landroid/graphics/BitmapFactory$Options;-><init>()V

    .line 78
    iput v2, p0, Landroid/graphics/BitmapFactory$Options;->inSampleSize:I

    .line 79
    invoke-static {p2, p0}, Landroid/graphics/BitmapFactory;->decodeFile(Ljava/lang/String;Landroid/graphics/BitmapFactory$Options;)Landroid/graphics/Bitmap;

    move-result-object p0

    return-object p0

    :cond_38
    :goto_38
    return-object v0
.end method

.method private static displayName(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;
    .registers 9

    .line 95
    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const/4 p0, 0x1

    new-array v2, p0, [Ljava/lang/String;

    const-string p0, "_display_name"

    const/4 v6, 0x0

    aput-object p0, v2, v6

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    move-object v1, p1

    invoke-virtual/range {v0 .. v5}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;

    move-result-object p0
    :try_end_14
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_14} :catch_33

    if-eqz p0, :cond_2e

    .line 97
    :try_start_16
    invoke-interface {p0}, Landroid/database/Cursor;->moveToFirst()Z

    move-result p1

    if-eqz p1, :cond_2e

    invoke-interface {p0, v6}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object p1
    :try_end_20
    .catchall {:try_start_16 .. :try_end_20} :catchall_24

    .line 98
    :try_start_20
    invoke-interface {p0}, Landroid/database/Cursor;->close()V
    :try_end_23
    .catch Ljava/lang/Exception; {:try_start_20 .. :try_end_23} :catch_33

    return-object p1

    :catchall_24
    move-exception p1

    .line 95
    :try_start_25
    invoke-interface {p0}, Landroid/database/Cursor;->close()V
    :try_end_28
    .catchall {:try_start_25 .. :try_end_28} :catchall_29

    goto :goto_2d

    :catchall_29
    move-exception p0

    :try_start_2a
    invoke-virtual {p1, p0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_2d
    throw p1

    :cond_2e
    if-eqz p0, :cond_33

    .line 98
    invoke-interface {p0}, Landroid/database/Cursor;->close()V
    :try_end_33
    .catch Ljava/lang/Exception; {:try_start_2a .. :try_end_33} :catch_33

    :catch_33
    :cond_33
    const/4 p0, 0x0

    return-object p0
.end method

.method private static dp(Landroid/content/Context;I)I
    .registers 2

    int-to-float p1, p1

    .line 56
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object p0

    invoke-virtual {p0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p0

    iget p0, p0, Landroid/util/DisplayMetrics;->density:F

    mul-float/2addr p1, p0

    invoke-static {p1}, Ljava/lang/Math;->round(F)I

    move-result p0

    return p0
.end method

.method public static editCourse(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;)V
    .registers 21

    move-object/from16 v6, p0

    move-object/from16 v0, p1

    .line 178
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v7

    .line 179
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v9

    .line 180
    iget-object v1, v9, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v8, v1, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 181
    iget-object v1, v8, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_2e

    const-string v2, "\u8fd8\u6ca1\u6709\u65f6\u95f4\u6bb5"

    const-string v3, "\u5148\u521b\u5efa\u81f3\u5c11\u4e00\u4e2a\u4e0a\u8bfe\u65f6\u95f4\u6bb5\uff0c\u624d\u80fd\u5b89\u6392\u8bfe\u7a0b\u3002"

    const-string v4, "\u53bb\u6dfb\u52a0\u65f6\u95f4\u6bb5"

    const/4 v5, 0x0

    .line 182
    new-instance v8, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/16 v0, 0xb

    invoke-direct {v8, v6, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    move-object/from16 v0, p0

    move-object v1, v7

    move-object v6, v8

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void

    :cond_2e
    const/4 v1, 0x0

    if-nez v0, :cond_34

    const/4 v2, 0x1

    move v10, v2

    goto :goto_35

    :cond_34
    move v10, v1

    :goto_35
    if-eqz v10, :cond_3f

    .line 187
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Course;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Course;-><init>()V

    move-object v11, v0

    goto/16 :goto_d0

    .line 378
    :cond_3f
    new-instance v2, Lcom/etherealnymph/courseflow/Store$Course;

    invoke-direct {v2}, Lcom/etherealnymph/courseflow/Store$Course;-><init>()V

    .line 379
    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 380
    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    .line 381
    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    .line 382
    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    .line 383
    new-instance v3, Ljava/util/ArrayList;

    iget-object v4, v0, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-direct {v3, v4}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    .line 384
    iget v3, v0, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    iput v3, v2, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 385
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_67
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_cf

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Session;

    .line 386
    new-instance v4, Lcom/etherealnymph/courseflow/Store$Session;

    invoke-direct {v4}, Lcom/etherealnymph/courseflow/Store$Session;-><init>()V

    .line 387
    iget v5, v3, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    iput v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    .line 388
    iget-object v5, v3, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    .line 389
    iget-object v5, v3, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 390
    iget-object v5, v3, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 391
    new-instance v5, Ljava/util/ArrayList;

    iget-object v11, v3, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-direct {v5, v11}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    .line 392
    new-instance v5, Ljava/util/ArrayList;

    invoke-direct {v5}, Ljava/util/ArrayList;-><init>()V

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    .line 393
    invoke-virtual {v3}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v5

    invoke-virtual {v5}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v5

    :goto_a0
    invoke-interface {v5}, Ljava/util/Iterator;->hasNext()Z

    move-result v11

    if-eqz v11, :cond_bd

    invoke-interface {v5}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v11

    check-cast v11, Lcom/etherealnymph/courseflow/Store$WeekRange;

    .line 394
    iget-object v12, v4, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    new-instance v13, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v14, v11, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iget v15, v11, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iget-object v11, v11, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    invoke-direct {v13, v14, v15, v11}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>(IILjava/lang/String;)V

    invoke-virtual {v12, v13}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_a0

    .line 396
    :cond_bd
    iget v5, v3, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    iput v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 397
    iget v5, v3, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    iput v5, v4, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 398
    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    iput-object v3, v4, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 399
    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v3, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_67

    :cond_cf
    move-object v11, v2

    :goto_d0
    if-eqz v10, :cond_ea

    const-string v0, "course"

    .line 189
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 190
    sget-object v0, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    iget-object v2, v8, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v2, Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v2

    rem-int/lit8 v2, v2, 0x8

    aget v0, v0, v2

    iput v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 193
    :cond_ea
    new-instance v12, Lcom/etherealnymph/courseflow/Sheet;

    if-eqz v10, :cond_f1

    const-string v0, "\u6dfb\u52a0\u8bfe\u7a0b"

    goto :goto_f3

    :cond_f1
    const-string v0, "\u7f16\u8f91\u8bfe\u7a0b"

    :goto_f3
    if-eqz v10, :cond_f8

    const-string v2, "\u8bfe\u7a0b\u540d\u79f0\u3001\u5730\u70b9\u3001\u6559\u5e08\u4e0e\u4e0a\u8bfe\u65f6\u95f4"

    goto :goto_fa

    :cond_f8
    const-string v2, "\u4fee\u6539\u4f1a\u7acb\u5373\u5e94\u7528\u5230\u8bfe\u7a0b\u8868"

    .line 194
    :goto_fa
    invoke-direct {v12, v6, v7, v0, v2}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "\u8bfe\u7a0b\u540d\u79f0\uff0c\u4f8b\u5982 \u9ad8\u7b49\u6570\u5b66"

    .line 195
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v13

    .line 196
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    invoke-virtual {v13, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string v0, "\u8bfe\u7a0b\u540d\u79f0"

    .line 197
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 198
    invoke-virtual {v12, v13}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u8bfe\u7a0b\u4ee3\u7801\uff0c\u4f8b\u5982 CS1002"

    .line 199
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v14

    .line 200
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    invoke-virtual {v14, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string v0, "\u8bfe\u7a0b\u4ee3\u7801"

    .line 201
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 202
    invoke-virtual {v12, v14}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u9ed8\u8ba4\u5730\u70b9\uff08\u5355\u4e2a\u65f6\u6bb5\u53ef\u5355\u72ec\u8986\u76d6\uff09"

    .line 203
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v15

    .line 204
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    invoke-virtual {v15, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string v0, "\u9ed8\u8ba4\u5730\u70b9"

    .line 205
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 206
    invoke-virtual {v12, v15}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u591a\u4f4d\u6559\u5e08\u7528\u987f\u53f7\u6216\u9017\u53f7\u5206\u9694"

    .line 207
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v5

    .line 208
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    const-string v2, "\u3001"

    invoke-static {v2, v0}, Ljava/lang/String;->join(Ljava/lang/CharSequence;Ljava/lang/Iterable;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v5, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string v0, "\u9ed8\u8ba4\u6559\u5e08"

    .line 209
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 210
    invoke-virtual {v12, v5}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u8bfe\u7a0b\u989c\u8272"

    .line 212
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 213
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 214
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 215
    invoke-static {v6, v7, v0, v11}, Lcom/etherealnymph/courseflow/Pickers;->renderSwatches(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V

    .line 217
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const-string v2, "\u4e0a\u8bfe\u65f6\u95f4"

    .line 218
    invoke-static {v6, v2, v7}, Lcom/etherealnymph/courseflow/Ui;->section(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v2

    const/4 v3, -0x2

    const/high16 v4, 0x3f800000    # 1.0f

    .line 0
    invoke-static {v1, v3, v4, v0, v2}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v1, "\uff0b \u6dfb\u52a0"

    .line 220
    iget v2, v7, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v6, v1, v2}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v4

    .line 221
    invoke-virtual {v0, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 222
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v2, -0x1

    invoke-direct {v1, v2, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v2, 0x41800000    # 16.0f

    .line 224
    invoke-static {v6, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    iput v2, v1, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 225
    invoke-virtual {v12, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/widget/LinearLayout;Landroid/widget/LinearLayout$LayoutParams;)V

    .line 227
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 228
    invoke-virtual {v12, v3}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 229
    new-instance v16, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;

    move-object/from16 v0, v16

    move-object/from16 v1, p0

    move-object v2, v7

    move-object/from16 v17, v3

    move-object v3, v8

    move-object/from16 p1, v12

    move-object v12, v4

    move-object/from16 v4, v17

    move-object/from16 v17, v5

    move-object v5, v11

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V

    .line 237
    invoke-virtual/range {v16 .. v16}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->run()V

    .line 238
    new-instance v5, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;

    move-object v0, v5

    move-object v4, v11

    move-object/from16 v18, v9

    move-object v9, v5

    move-object/from16 v5, v16

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;)V

    invoke-virtual {v12, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    if-eqz v10, :cond_1bd

    const-string v0, "\u6dfb\u52a0\u5230\u8bfe\u7a0b\u8868"

    goto :goto_1bf

    :cond_1bd
    const-string v0, "\u4fdd\u5b58\u4fee\u6539"

    .line 249
    :goto_1bf
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v12

    .line 250
    new-instance v9, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;

    move-object v0, v9

    move-object v1, v13

    move-object/from16 v2, p0

    move-object v3, v11

    move-object v4, v14

    move-object v5, v15

    move-object/from16 v6, v17

    move v7, v10

    move-object v11, v9

    move-object/from16 v9, v18

    move-object/from16 v10, p1

    invoke-direct/range {v0 .. v10}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;-><init>(Landroid/widget/EditText;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;Landroid/widget/EditText;Landroid/widget/EditText;Landroid/widget/EditText;ZLcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v12, v11}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 282
    invoke-virtual/range {p1 .. p1}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v0, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 283
    invoke-virtual/range {p1 .. p1}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static editTerm(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 17

    move-object/from16 v6, p0

    .line 27
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v7

    .line 28
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v8

    .line 29
    iget-object v0, v8, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 30
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v0, Ljava/lang/String;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v0

    if-nez v0, :cond_20

    .line 31
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v0

    .line 32
    :cond_20
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v0

    filled-new-array {v0}, [Ljava/time/LocalDate;

    move-result-object v10

    .line 34
    new-instance v11, Lcom/etherealnymph/courseflow/Sheet;

    const-string v0, "\u5b66\u671f\u4e0e\u7b2c\u4e00\u5468"

    const-string v1, "\u7b2c\u4e00\u5468\u4ece\u6240\u9009\u65e5\u671f\u6240\u5728\u7684\u5468\u4e00\u5f00\u59cb\u8ba1\u7b97"

    invoke-direct {v11, v6, v7, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "\u5b66\u671f\u540d\u79f0\uff0c\u4f8b\u5982\uff1a2026 \u79cb\u5b63\u5b66\u671f"

    .line 35
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v12

    .line 36
    iget-object v0, v9, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    invoke-virtual {v12, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string v0, "\u5b66\u671f\u540d\u79f0"

    .line 37
    invoke-virtual {v11, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 38
    invoke-virtual {v11, v12}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u7b2c\u4e00\u5468\u5f00\u59cb\u65e5"

    .line 40
    invoke-virtual {v11, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    const/4 v13, 0x0

    .line 41
    aget-object v0, v10, v13

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    aget-object v1, v10, v13

    .line 42
    invoke-virtual {v1}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v1

    invoke-virtual {v1}, Ljava/time/DayOfWeek;->getValue()I

    move-result v1

    .line 41
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, "  \u00b7  "

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v14

    const v0, 0x800013

    .line 42
    invoke-virtual {v14, v0}, Landroid/widget/TextView;->setGravity(I)V

    .line 43
    new-instance v15, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;

    const/4 v5, 0x1

    move-object v0, v15

    move-object/from16 v1, p0

    move-object v2, v7

    move-object v3, v10

    move-object v4, v14

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/time/LocalDate;Landroid/widget/TextView;I)V

    invoke-virtual {v14, v15}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 47
    invoke-virtual {v11, v14}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 48
    iget v0, v7, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v1, "\u8bfe\u8868\u6309\u5468\u4e00\u81f3\u5468\u65e5\u4e3a\u4e00\u5468\u8ba1\u7b97\uff1b\u4fee\u6539\u540e\u6bcf\u5468\u7684\u5468\u6b21\u4f1a\u91cd\u65b0\u5bf9\u9f50\u3002"

    const/high16 v2, 0x41380000    # 11.5f

    invoke-static {v6, v1, v2, v0, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v1, 0x41000000    # 8.0f

    .line 49
    invoke-static {v6, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v0, v13, v1, v13, v13}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 50
    invoke-virtual {v11, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u4fdd\u5b58\u5b66\u671f\u8bbe\u7f6e"

    .line 52
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v13

    .line 53
    new-instance v14, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;

    const/4 v7, 0x1

    move-object v0, v14

    move-object v1, v12

    move-object v2, v9

    move-object v4, v8

    move-object v5, v11

    move-object/from16 v6, p0

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/io/Serializable;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v13, v14}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 65
    invoke-virtual {v11}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v0, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 66
    invoke-virtual {v11}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static ensureChannel(Landroid/content/Context;)V
    .registers 6

    .line 32
    const-class v0, Landroid/app/NotificationManager;

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/NotificationManager;

    if-nez p0, :cond_b

    return-void

    .line 34
    :cond_b
    new-instance v0, Landroid/app/NotificationChannel;

    const-string v1, "courseflow_todos"

    const-string v2, "\u5f85\u529e\u63d0\u9192"

    const/4 v3, 0x4

    invoke-direct {v0, v1, v2, v3}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    const-string v1, "\u5f85\u529e\u5230\u8fbe\u8bbe\u5b9a\u65f6\u95f4\u65f6\u63d0\u9192"

    .line 36
    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->setDescription(Ljava/lang/String;)V

    const/4 v1, 0x1

    .line 37
    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->enableLights(Z)V

    const v2, -0xf0859c

    .line 38
    invoke-virtual {v0, v2}, Landroid/app/NotificationChannel;->setLightColor(I)V

    .line 39
    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->enableVibration(Z)V

    new-array v2, v3, [J

    .line 40
    fill-array-data v2, :array_68

    invoke-virtual {v0, v2}, Landroid/app/NotificationChannel;->setVibrationPattern([J)V

    .line 41
    invoke-virtual {p0, v0}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    .line 43
    new-instance v0, Landroid/app/NotificationChannel;

    const-string v2, "courseflow_todo_alarm"

    const-string v4, "\u5f85\u529e\u95f9\u94c3"

    invoke-direct {v0, v2, v4, v3}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    const-string v2, "\u5f85\u529e\u63d0\u524d\u63d0\u9192\u9009\u62e9\u54cd\u94c3\u65f6\u4f7f\u7528"

    .line 45
    invoke-virtual {v0, v2}, Landroid/app/NotificationChannel;->setDescription(Ljava/lang/String;)V

    .line 46
    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->enableVibration(Z)V

    new-array v1, v3, [J

    .line 47
    fill-array-data v1, :array_7c

    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->setVibrationPattern([J)V

    .line 48
    invoke-static {v3}, Landroid/media/RingtoneManager;->getDefaultUri(I)Landroid/net/Uri;

    move-result-object v1

    new-instance v2, Landroid/media/AudioAttributes$Builder;

    invoke-direct {v2}, Landroid/media/AudioAttributes$Builder;-><init>()V

    .line 51
    invoke-virtual {v2, v3}, Landroid/media/AudioAttributes$Builder;->setUsage(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v2

    .line 52
    invoke-virtual {v2, v3}, Landroid/media/AudioAttributes$Builder;->setContentType(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v2

    .line 53
    invoke-virtual {v2}, Landroid/media/AudioAttributes$Builder;->build()Landroid/media/AudioAttributes;

    move-result-object v2

    .line 48
    invoke-virtual {v0, v1, v2}, Landroid/app/NotificationChannel;->setSound(Landroid/net/Uri;Landroid/media/AudioAttributes;)V

    .line 54
    invoke-virtual {p0, v0}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    return-void

    nop

    :array_68
    .array-data 8
        0x0
        0xb4
        0x5a
        0xb4
    .end array-data

    :array_7c
    .array-data 8
        0x0
        0x1f4
        0x12c
        0x1f4
    .end array-data
.end method

.method public static ensureChannel$1(Landroid/content/Context;)V
    .registers 7

    .line 30
    const-class v0, Landroid/app/NotificationManager;

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/NotificationManager;

    if-nez p0, :cond_b

    return-void

    .line 32
    :cond_b
    new-instance v0, Landroid/app/NotificationChannel;

    const-string v1, "courseflow_alarms"

    const-string v2, "\u95f9\u949f"

    const/4 v3, 0x4

    invoke-direct {v0, v1, v2, v3}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    const-string v1, "\u5de5\u4f5c\u65e5\u3001\u975e\u5de5\u4f5c\u65e5\u4e0e\u81ea\u5b9a\u4e49\u95f9\u949f"

    .line 34
    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->setDescription(Ljava/lang/String;)V

    const/4 v1, 0x0

    .line 37
    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->enableVibration(Z)V

    .line 38
    invoke-static {v3}, Landroid/media/RingtoneManager;->getDefaultUri(I)Landroid/net/Uri;

    move-result-object v2

    const/4 v4, 0x2

    if-nez v2, :cond_29

    .line 39
    invoke-static {v4}, Landroid/media/RingtoneManager;->getDefaultUri(I)Landroid/net/Uri;

    move-result-object v2

    .line 40
    :cond_29
    new-instance v5, Landroid/media/AudioAttributes$Builder;

    invoke-direct {v5}, Landroid/media/AudioAttributes$Builder;-><init>()V

    .line 41
    invoke-virtual {v5, v3}, Landroid/media/AudioAttributes$Builder;->setUsage(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v5

    .line 42
    invoke-virtual {v5, v3}, Landroid/media/AudioAttributes$Builder;->setContentType(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v3

    .line 43
    invoke-virtual {v3}, Landroid/media/AudioAttributes$Builder;->build()Landroid/media/AudioAttributes;

    move-result-object v3

    .line 44
    invoke-virtual {v0, v2, v3}, Landroid/app/NotificationChannel;->setSound(Landroid/net/Uri;Landroid/media/AudioAttributes;)V

    .line 45
    invoke-virtual {p0, v0}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    .line 47
    new-instance v0, Landroid/app/NotificationChannel;

    const-string v2, "courseflow_alarms_ringing"

    const-string v3, "\u95f9\u949f\u54cd\u94c3"

    invoke-direct {v0, v2, v3, v4}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    const-string v2, "\u54cd\u94c3\u7531\u95f9\u949f\u670d\u52a1\u64ad\u653e"

    .line 49
    invoke-virtual {v0, v2}, Landroid/app/NotificationChannel;->setDescription(Ljava/lang/String;)V

    const/4 v2, 0x0

    .line 50
    invoke-virtual {v0, v2, v2}, Landroid/app/NotificationChannel;->setSound(Landroid/net/Uri;Landroid/media/AudioAttributes;)V

    .line 51
    invoke-virtual {v0, v1}, Landroid/app/NotificationChannel;->enableVibration(Z)V

    .line 52
    invoke-virtual {p0, v0}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    return-void
.end method

.method public static fileShortcut(Landroid/content/Context;Landroid/net/Uri;)Lcom/etherealnymph/courseflow/Store$Attachment;
    .registers 5

    .line 51
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Attachment;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Attachment;-><init>()V

    const-string v1, "att"

    .line 52
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    const-string v1, "file"

    .line 53
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    .line 54
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->displayName(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v1

    if-eqz v1, :cond_1d

    .line 55
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_1f

    :cond_1d
    const-string v1, "\u6587\u4ef6"

    :cond_1f
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    .line 56
    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Attachment;->uri:Ljava/lang/String;

    .line 57
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    invoke-virtual {v1, p1}, Landroid/content/ContentResolver;->getType(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    .line 59
    :try_start_31
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p0

    const/4 v1, 0x1

    invoke-virtual {p0, p1, v1}, Landroid/content/ContentResolver;->takePersistableUriPermission(Landroid/net/Uri;I)V
    :try_end_39
    .catch Ljava/lang/Exception; {:try_start_31 .. :try_end_39} :catch_39

    :catch_39
    return-object v0
.end method

.method static fit(Landroid/widget/LinearLayout;)V
    .registers 4

    .line 62
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 63
    sget-object v1, Lcom/etherealnymph/courseflow/Pickers;->WIDTHS:[I

    const-string v2, "width"

    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Pickers;->option(Landroid/content/Context;Ljava/lang/String;)I

    move-result v2

    aget v1, v1, v2

    if-nez v1, :cond_11

    return-void

    .line 65
    :cond_11
    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v2

    check-cast v2, Landroid/view/View;

    .line 66
    invoke-static {v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v0

    .line 67
    new-instance v1, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda1;

    invoke-direct {v1, v0, p0}, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda1;-><init>(ILandroid/widget/LinearLayout;)V

    invoke-virtual {v2, v1}, Landroid/view/View;->addOnLayoutChangeListener(Landroid/view/View$OnLayoutChangeListener;)V

    return-void
.end method

.method private static mergeOrAdd(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)V
    .registers 11

    .line 187
    iget-object v0, p2, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v0

    .line 188
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result v1

    .line 189
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/WeekSpec;->format(Ljava/util/ArrayList;)Ljava/lang/String;

    move-result-object v2

    .line 190
    iget-object v3, p1, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v3

    :cond_18
    :goto_18
    invoke-interface {v3}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    const/4 v5, 0x1

    if-eqz v4, :cond_65

    invoke-interface {v3}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Session;

    .line 191
    iget v6, v4, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    iget v7, p2, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    if-eq v6, v7, :cond_2c

    goto :goto_18

    .line 192
    :cond_2c
    iget-object v6, v4, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    iget-object v7, p2, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    invoke-virtual {v6, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-nez v6, :cond_37

    goto :goto_18

    .line 193
    :cond_37
    iget-object v6, v4, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    iget-object v7, p2, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v6, v7}, Ljava/util/ArrayList;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-nez v6, :cond_42

    goto :goto_18

    .line 194
    :cond_42
    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v6

    invoke-static {v6}, Lcom/etherealnymph/courseflow/WeekSpec;->format(Ljava/util/ArrayList;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v6, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-nez v6, :cond_51

    goto :goto_18

    .line 195
    :cond_51
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result v6

    add-int/2addr v6, v5

    if-ne v6, v0, :cond_18

    .line 197
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p0, v1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iput-object p0, v4, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    return-void

    .line 205
    :cond_65
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_6b
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    const/4 v1, 0x0

    if-eqz v0, :cond_ab

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Session;

    .line 206
    iget v2, v0, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    iget v3, p2, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    if-eq v2, v3, :cond_7f

    goto :goto_6b

    .line 207
    :cond_7f
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    iget-object v3, p2, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_8a

    goto :goto_6b

    .line 208
    :cond_8a
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v0

    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v2

    move v3, v5

    :goto_93
    const/16 v4, 0x3c

    if-gt v3, v4, :cond_a8

    .line 104
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/WeekSpec;->covers(Ljava/util/ArrayList;I)Z

    move-result v4

    if-eqz v4, :cond_a5

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/WeekSpec;->covers(Ljava/util/ArrayList;I)Z

    move-result v4

    if-eqz v4, :cond_a5

    move v1, v5

    goto :goto_a8

    :cond_a5
    add-int/lit8 v3, v3, 0x1

    goto :goto_93

    :cond_a8
    :goto_a8
    if-nez v1, :cond_ac

    goto :goto_6b

    :cond_ab
    move v5, v1

    :cond_ac
    if-nez v5, :cond_b3

    .line 201
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {p0, p2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_b3
    return-void
.end method

.method public static modeLabel(Lcom/etherealnymph/courseflow/Store$Alarm;)Ljava/lang/String;
    .registers 10

    .line 160
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    const-string v1, "workday"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_d

    const-string p0, "\u5de5\u4f5c\u65e5\uff08\u6392\u9664\u8282\u5047\u65e5\uff09"

    return-object p0

    :cond_d
    const-string v0, "offday"

    .line 161
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_1a

    const-string p0, "\u975e\u5de5\u4f5c\u65e5\uff08\u542b\u8282\u5047\u65e5\uff09"

    return-object p0

    :cond_1a
    const-string v0, "workday_plus"

    .line 162
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_27

    const-string p0, "\u5de5\u4f5c\u65e5 + \u81ea\u5b9a\u4e49\u65e5\u671f"

    return-object p0

    .line 163
    :cond_27
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "\u81ea\u5b9a\u4e49 \u00b7 "

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    const-string v2, "\u4e00"

    const-string v3, "\u4e8c"

    const-string v4, "\u4e09"

    const-string v5, "\u56db"

    const-string v6, "\u4e94"

    const-string v7, "\u516d"

    const-string v8, "\u65e5"

    .line 164
    filled-new-array/range {v2 .. v8}, [Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    :goto_41
    const/4 v3, 0x7

    if-ge v2, v3, :cond_53

    .line 166
    iget v3, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    const/4 v4, 0x1

    shl-int/2addr v4, v2

    and-int/2addr v3, v4

    if-eqz v3, :cond_50

    aget-object v3, v1, v2

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :cond_50
    add-int/lit8 v2, v2, 0x1

    goto :goto_41

    .line 168
    :cond_53
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    if-eqz v1, :cond_70

    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_70

    const-string v1, " + "

    .line 169
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->size()I

    move-result p0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p0, " \u4e2a\u65e5\u671f"

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 171
    :cond_70
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static nextTrigger(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)J
    .registers 12

    .line 125
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object p0

    .line 126
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    .line 127
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v1

    const/4 v3, 0x0

    move v4, v3

    :goto_e
    const/16 v5, 0x172

    if-ge v4, v5, :cond_c7

    int-to-long v5, v4

    .line 129
    invoke-virtual {v0, v5, v6}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v5

    .line 138
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v6

    .line 139
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    if-eqz v7, :cond_34

    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-nez v7, :cond_34

    .line 140
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    invoke-static {v7}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v7

    if-eqz v7, :cond_34

    .line 141
    invoke-virtual {v5, v7}, Ljava/time/LocalDate;->isBefore(Ljava/time/chrono/ChronoLocalDate;)Z

    move-result v7

    if-eqz v7, :cond_34

    goto :goto_6a

    .line 143
    :cond_34
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    if-eqz v7, :cond_4d

    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-nez v7, :cond_4d

    .line 144
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    invoke-static {v7}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v7

    if-eqz v7, :cond_4d

    .line 145
    invoke-virtual {v5, v7}, Ljava/time/LocalDate;->isAfter(Ljava/time/chrono/ChronoLocalDate;)Z

    move-result v7

    if-eqz v7, :cond_4d

    goto :goto_6a

    :cond_4d
    const-string v7, "workday_plus"

    .line 147
    iget-object v8, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v7, v8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7

    const/4 v8, 0x1

    if-eqz v7, :cond_6c

    .line 148
    invoke-virtual {p0, v5}, Lcom/etherealnymph/courseflow/Store;->isWorkday(Ljava/time/LocalDate;)Z

    move-result v7

    if-eqz v7, :cond_5f

    goto :goto_b0

    .line 149
    :cond_5f
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    if-eqz v7, :cond_6a

    invoke-virtual {v7, v6}, Ljava/util/ArrayList;->contains(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_6a

    goto :goto_b0

    :cond_6a
    :goto_6a
    move v8, v3

    goto :goto_b0

    :cond_6c
    const-string v7, "custom"

    .line 151
    iget-object v9, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v7, v9}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7

    if-eqz v7, :cond_81

    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    if-eqz v7, :cond_81

    .line 152
    invoke-virtual {v7, v6}, Ljava/util/ArrayList;->contains(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_81

    goto :goto_b0

    :cond_81
    const-string v6, "workday"

    .line 153
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v6, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_90

    invoke-virtual {p0, v5}, Lcom/etherealnymph/courseflow/Store;->isWorkday(Ljava/time/LocalDate;)Z

    move-result v8

    goto :goto_b0

    :cond_90
    const-string v6, "offday"

    .line 154
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v6, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_a0

    invoke-virtual {p0, v5}, Lcom/etherealnymph/courseflow/Store;->isWorkday(Ljava/time/LocalDate;)Z

    move-result v6

    xor-int/2addr v8, v6

    goto :goto_b0

    .line 42
    :cond_a0
    invoke-virtual {v5}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v6

    invoke-virtual {v6}, Ljava/time/DayOfWeek;->getValue()I

    move-result v6

    sub-int/2addr v6, v8

    shl-int v6, v8, v6

    .line 156
    iget v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    and-int/2addr v6, v7

    if-eqz v6, :cond_6a

    :goto_b0
    if-nez v8, :cond_b3

    goto :goto_c3

    .line 131
    :cond_b3
    iget v6, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    iget v7, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    invoke-static {v5, v6, v7}, Lcom/etherealnymph/courseflow/Dates;->at(Ljava/time/LocalDate;II)J

    move-result-wide v5

    const-wide/16 v7, 0x3e8

    add-long/2addr v7, v1

    cmp-long v7, v5, v7

    if-lez v7, :cond_c3

    return-wide v5

    :cond_c3
    :goto_c3
    add-int/lit8 v4, v4, 0x1

    goto/16 :goto_e

    :cond_c7
    const-wide/16 p0, 0x0

    return-wide p0
.end method

.method public static notification(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/app/PendingIntent;Ljava/lang/String;)Landroid/app/Notification;
    .registers 8

    .line 185
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/courseflow/AlarmActivity;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 186
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    const-string v2, "alarm_id"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const/high16 v1, 0x14000000

    .line 187
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setFlags(I)Landroid/content/Intent;

    .line 188
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "open"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result v1

    const/high16 v2, 0xc000000

    invoke-static {p0, v1, v0, v2}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v0

    .line 190
    new-instance v1, Landroid/app/Notification$Builder;

    invoke-direct {v1, p0, p3}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    const p3, 0x7f030004

    .line 191
    invoke-virtual {v1, p3}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    move-result-object p3

    .line 192
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_47

    const-string v1, "\u8be5\u8d77\u5e8a\u4e86"

    goto :goto_49

    :cond_47
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    :goto_49
    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u95f9\u949f \u00b7 "

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {p3, v1}, Landroid/app/Notification$Builder;->setContentTitle(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object p3

    sget-object v1, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    iget v2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    .line 194
    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    iget v3, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    iget p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    invoke-static {p1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p1

    filled-new-array {v2, v3, p1}, [Ljava/lang/Object;

    move-result-object p1

    const-string v2, "\u73b0\u5728 %02d:%02d \u00b7 \u54cd\u94c3 %d \u79d2"

    .line 193
    invoke-static {v1, v2, p1}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p3, p1}, Landroid/app/Notification$Builder;->setContentText(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object p1

    const-string p3, "alarm"

    .line 195
    invoke-virtual {p1, p3}, Landroid/app/Notification$Builder;->setCategory(Ljava/lang/String;)Landroid/app/Notification$Builder;

    move-result-object p1

    const/4 p3, 0x2

    .line 196
    invoke-virtual {p1, p3}, Landroid/app/Notification$Builder;->setPriority(I)Landroid/app/Notification$Builder;

    move-result-object p1

    const/4 p3, 0x1

    .line 197
    invoke-virtual {p1, p3}, Landroid/app/Notification$Builder;->setOngoing(Z)Landroid/app/Notification$Builder;

    move-result-object p1

    const/4 v1, 0x0

    .line 198
    invoke-virtual {p1, v1}, Landroid/app/Notification$Builder;->setAutoCancel(Z)Landroid/app/Notification$Builder;

    move-result-object p1

    .line 199
    invoke-virtual {p1, p3}, Landroid/app/Notification$Builder;->setVisibility(I)Landroid/app/Notification$Builder;

    move-result-object p1

    .line 200
    invoke-virtual {p1, v0}, Landroid/app/Notification$Builder;->setContentIntent(Landroid/app/PendingIntent;)Landroid/app/Notification$Builder;

    move-result-object p1

    .line 201
    invoke-virtual {p1, v0, p3}, Landroid/app/Notification$Builder;->setFullScreenIntent(Landroid/app/PendingIntent;Z)Landroid/app/Notification$Builder;

    move-result-object p1

    .line 202
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    invoke-virtual {p1, v0, v1}, Landroid/app/Notification$Builder;->setWhen(J)Landroid/app/Notification$Builder;

    move-result-object p1

    .line 203
    invoke-virtual {p1, p3}, Landroid/app/Notification$Builder;->setShowWhen(Z)Landroid/app/Notification$Builder;

    move-result-object p1

    new-instance p3, Landroid/app/Notification$Action$Builder;

    const v0, 0x7f030007

    .line 205
    invoke-static {p0, v0}, Landroid/graphics/drawable/Icon;->createWithResource(Landroid/content/Context;I)Landroid/graphics/drawable/Icon;

    move-result-object p0

    const-string v0, "\u77e5\u9053\u4e86"

    invoke-direct {p3, p0, v0, p2}, Landroid/app/Notification$Action$Builder;-><init>(Landroid/graphics/drawable/Icon;Ljava/lang/CharSequence;Landroid/app/PendingIntent;)V

    .line 206
    invoke-virtual {p3}, Landroid/app/Notification$Action$Builder;->build()Landroid/app/Notification$Action;

    move-result-object p0

    .line 204
    invoke-virtual {p1, p0}, Landroid/app/Notification$Builder;->addAction(Landroid/app/Notification$Action;)Landroid/app/Notification$Builder;

    move-result-object p0

    .line 207
    invoke-virtual {p0}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;

    move-result-object p0

    return-object p0
.end method

.method public static number(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;IIILcom/etherealnymph/courseflow/Pickers$OnNumber;)V
    .registers 16

    .line 77
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    const/4 v1, 0x0

    invoke-direct {v0, p0, p1, p2, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 78
    new-instance p2, Lcom/etherealnymph/courseflow/WheelPicker;

    move-object v2, p2

    move-object v3, p0

    move-object v4, p1

    move v5, p4

    move v6, p5

    move v7, p6

    invoke-direct/range {v2 .. v7}, Lcom/etherealnymph/courseflow/WheelPicker;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;III)V

    .line 79
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object p4

    const/16 p5, 0x11

    .line 80
    invoke-virtual {p4, p5}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 81
    new-instance p6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, 0x0

    const/4 v2, -0x2

    const/high16 v3, 0x3f800000    # 1.0f

    invoke-direct {p6, v1, v2, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {p4, p2, p6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/high16 p6, 0x41500000    # 13.0f

    .line 82
    iget v3, p1, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {p0, p3, p6, v3, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p3

    .line 83
    invoke-virtual {p3, p5}, Landroid/widget/TextView;->setGravity(I)V

    .line 84
    new-instance p5, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 p6, 0x428c0000    # 70.0f

    invoke-static {p0, p6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p6

    invoke-direct {p5, p6, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p4, p3, p5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 86
    invoke-virtual {v0, p4}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string p3, "\u786e\u5b9a"

    .line 87
    invoke-static {p0, p3, p1}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    .line 88
    new-instance p1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    invoke-direct {p1, p7, p2, v0, v1}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {p0, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 92
    invoke-virtual {v0, p0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 93
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static open(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V
    .registers 4

    const/4 v0, 0x0

    .line 29
    invoke-static {p0, p1, p2, v0}, Lcom/etherealnymph/courseflow/Pickers;->open(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;)V

    return-void
.end method

.method private static open(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;)V
    .registers 28

    move-object/from16 v13, p0

    .line 38
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v0

    .line 39
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v1

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    if-eqz v1, :cond_1a

    .line 40
    invoke-virtual {v1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_1c

    :cond_1a
    const-string v1, "Music/\u65f6\u5c7f"

    .line 41
    :cond_1c
    new-instance v14, Lcom/etherealnymph/courseflow/Sheet;

    if-nez p3, :cond_23

    const-string v1, "\u9ea6\u514b\u98ce \u00b7 \u4fdd\u5b58\u4e3a\u7b14\u8bb0\u9644\u4ef6"

    goto :goto_29

    :cond_23
    const-string v2, "\u9ea6\u514b\u98ce \u00b7 \u4fdd\u5b58\u5230\u624b\u673a "

    .line 42
    invoke-virtual {v2, v1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    :goto_29
    const-string v2, "\u5f55\u97f3"

    invoke-direct {v14, v13, v0, v2, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const/4 v1, 0x0

    .line 43
    filled-new-array {v1}, [Landroid/media/MediaRecorder;

    move-result-object v15

    .line 44
    filled-new-array {v1}, [Ljava/io/File;

    move-result-object v16

    .line 45
    filled-new-array {v1}, [Lcom/etherealnymph/courseflow/Store$Attachment;

    move-result-object v17

    const/4 v2, 0x1

    new-array v12, v2, [Z

    const/4 v3, 0x0

    aput-boolean v3, v12, v3

    .line 47
    filled-new-array {v3}, [I

    move-result-object v18

    .line 48
    new-instance v4, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v5

    invoke-direct {v4, v5}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    .line 49
    filled-new-array {v1}, [Landroid/media/MediaPlayer;

    move-result-object v11

    .line 51
    iget v1, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const-string v5, "00:00"

    const/high16 v6, 0x42080000    # 34.0f

    invoke-static {v13, v5, v6, v1, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    const/16 v1, 0x11

    .line 52
    invoke-virtual {v2, v1}, Landroid/widget/TextView;->setGravity(I)V

    .line 53
    invoke-virtual {v14, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 54
    iget v5, v0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v6, "\u70b9\u51fb\u5f00\u59cb\u5f55\u97f3"

    const/high16 v7, 0x41380000    # 11.5f

    invoke-static {v13, v6, v7, v5, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    .line 55
    invoke-virtual {v5, v1}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v1, 0x40c00000    # 6.0f

    .line 56
    invoke-static {v13, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/high16 v6, 0x41600000    # 14.0f

    invoke-static {v13, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v5, v3, v1, v3, v6}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 57
    invoke-virtual {v14, v5}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 58
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    const-string v6, "\u5f00\u59cb\u5f55\u97f3"

    .line 59
    invoke-static {v13, v6, v0}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v10

    const-string v6, "\u64ad\u653e"

    .line 60
    invoke-static {v13, v6, v0}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v9

    .line 61
    invoke-virtual {v9, v3}, Landroid/widget/TextView;->setEnabled(Z)V

    const v6, 0x3ecccccd    # 0.4f

    .line 62
    invoke-virtual {v9, v6}, Landroid/view/View;->setAlpha(F)V

    .line 63
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x2

    const/high16 v6, 0x3f800000    # 1.0f

    invoke-direct {v7, v3, v8, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v1, v10, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 65
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v7, v3, v8, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v6, 0x41000000    # 8.0f

    .line 67
    invoke-static {v13, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    iput v6, v7, Landroid/widget/LinearLayout$LayoutParams;->leftMargin:I

    .line 68
    invoke-virtual {v1, v9, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 69
    invoke-virtual {v14, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    if-eqz p3, :cond_bf

    const-string v1, "\u4fdd\u5b58\u5230\u624b\u673a"

    goto :goto_c6

    :cond_bf
    if-nez p2, :cond_c4

    const-string v1, "\u4fdd\u5b58\u4e3a\u8bed\u97f3\u7b14\u8bb0"

    goto :goto_c6

    :cond_c4
    const-string v1, "\u63d2\u5165\u5230\u5f53\u524d\u7b14\u8bb0"

    .line 71
    :goto_c6
    invoke-static {v13, v1, v0}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v8

    .line 73
    invoke-virtual {v8, v3}, Landroid/widget/TextView;->setEnabled(Z)V

    const v0, 0x3ecccccd    # 0.4f

    .line 74
    invoke-virtual {v8, v0}, Landroid/view/View;->setAlpha(F)V

    .line 75
    invoke-virtual {v14, v8}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 77
    new-instance v7, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;

    move-object v0, v7

    move-object v1, v4

    move-object v3, v5

    move-object v4, v10

    move-object v5, v9

    move-object v6, v8

    move-object v13, v7

    move-object/from16 v7, p0

    move-object/from16 v20, v8

    move-object/from16 v8, v18

    move-object/from16 v19, v9

    move-object v9, v15

    move-object/from16 v21, v15

    move-object v15, v10

    move-object/from16 v10, v17

    move-object/from16 v22, v11

    move-object/from16 v11, v16

    move-object/from16 v23, v12

    invoke-direct/range {v0 .. v12}, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda0;-><init>(Landroid/os/Handler;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Landroid/widget/TextView;Lcom/etherealnymph/courseflow/MainActivity;[I[Landroid/media/MediaRecorder;[Lcom/etherealnymph/courseflow/Store$Attachment;[Ljava/io/File;[Z)V

    invoke-virtual {v15, v13}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 86
    new-instance v6, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;

    const/4 v5, 0x3

    move-object v0, v6

    move-object/from16 v1, v17

    move-object/from16 v2, v22

    move-object/from16 v3, v19

    move-object/from16 v4, p0

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    move-object/from16 v0, v19

    invoke-virtual {v0, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 107
    new-instance v9, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;

    move-object v0, v9

    move-object/from16 v2, p1

    move-object/from16 v3, p3

    move-object/from16 v4, v16

    move-object/from16 v5, p0

    move-object/from16 v6, v18

    move-object/from16 v7, p2

    move-object v8, v14

    invoke-direct/range {v0 .. v8}, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda1;-><init>([Lcom/etherealnymph/courseflow/Store$Attachment;Ljava/lang/String;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;[Ljava/io/File;Lcom/etherealnymph/courseflow/MainActivity;[ILcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;Lcom/etherealnymph/courseflow/Sheet;)V

    move-object/from16 v0, v20

    invoke-virtual {v0, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 146
    invoke-virtual {v14}, Lcom/etherealnymph/courseflow/Sheet;->dialog()Landroid/app/Dialog;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;

    move-object/from16 v2, v21

    move-object/from16 v4, v22

    move-object/from16 v3, v23

    invoke-direct {v1, v3, v2, v4}, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;-><init>([Z[Landroid/media/MediaRecorder;[Landroid/media/MediaPlayer;)V

    invoke-virtual {v0, v1}, Landroid/app/Dialog;->setOnDismissListener(Landroid/content/DialogInterface$OnDismissListener;)V

    .line 160
    invoke-virtual {v14}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static openHolidayManager(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;)V
    .registers 18

    move-object/from16 v8, p0

    .line 145
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v9

    .line 146
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v7

    .line 147
    new-instance v10, Lcom/etherealnymph/courseflow/Sheet;

    const-string v0, "\u8282\u5047\u65e5\u4e0e\u8c03\u4f11"

    const-string v1, "\u8282\u5047\u65e5\u4ee5 JSON \u6216\u624b\u52a8\u6dfb\u52a0\uff0c\u95f9\u949f\u4f1a\u636e\u6b64\u5224\u65ad\u5de5\u4f5c\u65e5"

    invoke-direct {v10, v8, v9, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 148
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 149
    invoke-virtual {v10, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const/4 v11, 0x1

    new-array v12, v11, [Ljava/lang/Runnable;

    .line 151
    new-instance v13, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;

    move-object v0, v13

    move-object v2, v7

    move-object/from16 v3, p0

    move-object v4, v9

    move-object v5, v12

    move-object/from16 v6, p1

    invoke-direct/range {v0 .. v6}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;-><init>(Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/lang/Runnable;Ljava/lang/Runnable;)V

    const/4 v14, 0x0

    aput-object v13, v12, v14

    .line 190
    invoke-virtual {v13}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->run()V

    .line 192
    invoke-virtual {v10}, Lcom/etherealnymph/courseflow/Sheet;->divider()V

    const-string v0, "\u624b\u52a8\u6dfb\u52a0"

    .line 193
    invoke-virtual {v10, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 194
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    filled-new-array {v0}, [Ljava/time/LocalDate;

    move-result-object v6

    const-string v0, "\u9009\u62e9\u65e5\u671f"

    .line 195
    invoke-static {v8, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v13

    const v0, 0x800013

    .line 196
    invoke-virtual {v13, v0}, Landroid/widget/TextView;->setGravity(I)V

    .line 197
    new-instance v15, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;

    const/4 v5, 0x0

    move-object v0, v15

    move-object/from16 v1, p0

    move-object v2, v9

    move-object v3, v6

    move-object v4, v13

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/time/LocalDate;Landroid/widget/TextView;I)V

    invoke-virtual {v13, v15}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 201
    aget-object v0, v6, v14

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    aget-object v1, v6, v14

    .line 42
    invoke-virtual {v1}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v1

    invoke-virtual {v1}, Ljava/time/DayOfWeek;->getValue()I

    move-result v1

    .line 201
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, " \u00b7 "

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v13, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 202
    invoke-virtual {v10, v13}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u540d\u79f0\uff0c\u4f8b\u5982\uff1a\u56fd\u5e86\u8282 / \u8c03\u4f11\u4e0a\u73ed"

    .line 203
    invoke-static {v8, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v3

    .line 204
    invoke-virtual {v10, v3}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u8282\u5047\u65e5\uff08\u4f11\u606f\uff09"

    .line 205
    invoke-static {v8, v0, v9, v11}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v0

    new-array v4, v11, [Z

    aput-boolean v14, v4, v14

    .line 207
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/4 v2, 0x3

    invoke-direct {v1, v4, v0, v9, v2}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 212
    invoke-virtual {v10, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u6dfb\u52a0 / \u66f4\u65b0\u8fd9\u4e00\u5929"

    .line 213
    invoke-static {v8, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v13

    .line 214
    new-instance v15, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;

    move-object v0, v15

    move-object v1, v6

    move-object v2, v7

    move-object/from16 v5, p0

    move-object v6, v12

    move-object/from16 v7, p1

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;-><init>([Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Store;Landroid/widget/EditText;[ZLcom/etherealnymph/courseflow/MainActivity;[Ljava/lang/Runnable;Ljava/lang/Runnable;)V

    invoke-virtual {v13, v15}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 233
    invoke-virtual {v10, v13}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    const-string v0, "\u4ece JSON \u5bfc\u5165\u8282\u5047\u65e5"

    .line 234
    invoke-static {v8, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 235
    new-instance v1, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;

    invoke-direct {v1, v10, v8, v11}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 239
    invoke-virtual {v10, v0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    const-string v0, "\u67e5\u770b\u5bfc\u5165\u683c\u5f0f\u793a\u4f8b"

    .line 240
    iget v1, v9, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v8, v0, v1}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v0

    .line 241
    new-instance v1, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;

    invoke-direct {v1, v8, v14}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 242
    invoke-virtual {v10, v0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 243
    invoke-virtual {v10}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static openPublic(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;)V
    .registers 4

    const/4 v0, 0x0

    .line 33
    invoke-static {p0, p1, v0, p2}, Lcom/etherealnymph/courseflow/Pickers;->open(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;)V

    return-void
.end method

.method private static openSessionPicker(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;)V
    .registers 31

    move-object/from16 v8, p0

    move-object/from16 v9, p1

    move-object/from16 v10, p2

    move-object/from16 v11, p3

    .line 416
    iget-object v0, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_18

    const-string v0, "\u6ca1\u6709\u53ef\u7528\u65f6\u95f4\u6bb5"

    const-string v1, "\u8bf7\u5148\u5728\u300c\u65f6\u95f4\u6bb5\u300d\u91cc\u6dfb\u52a0\u4e00\u8282\u8bfe\u7684\u65f6\u95f4\u3002"

    .line 417
    invoke-static {v8, v9, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    return-void

    .line 420
    :cond_18
    new-instance v12, Lcom/etherealnymph/courseflow/Store$Session;

    invoke-direct {v12}, Lcom/etherealnymph/courseflow/Store$Session;-><init>()V

    const/4 v0, 0x1

    const/4 v13, 0x0

    if-eqz v11, :cond_6c

    .line 422
    iget v1, v11, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    iput v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    .line 423
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    .line 424
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 425
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 426
    new-instance v1, Ljava/util/ArrayList;

    iget-object v2, v11, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-direct {v1, v2}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    .line 427
    invoke-virtual/range {p3 .. p3}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v1

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_42
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_5f

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$WeekRange;

    .line 428
    iget-object v3, v12, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    new-instance v4, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v5, v2, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iget v6, v2, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    invoke-direct {v4, v5, v6, v2}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>(IILjava/lang/String;)V

    invoke-virtual {v3, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_42

    .line 430
    :cond_5f
    iget v1, v11, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    iput v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 431
    iget v1, v11, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    iput v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 432
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    goto :goto_a3

    .line 434
    :cond_6c
    iput v0, v12, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    .line 435
    iget-object v1, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1, v13}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    const-string v1, ""

    .line 436
    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 437
    sget v1, Lcom/etherealnymph/courseflow/WeekSpec;->$r8$clinit:I

    .line 62
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    .line 63
    new-instance v2, Lcom/etherealnymph/courseflow/Store$WeekRange;

    invoke-direct {v2}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>()V

    .line 64
    iput v0, v2, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    const/16 v3, 0x14

    .line 65
    iput v3, v2, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    const-string v4, "all"

    .line 66
    invoke-static {v4}, Lcom/etherealnymph/courseflow/Store;->normalizeParity(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v2, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    .line 67
    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 437
    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    .line 438
    iput v0, v12, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 439
    iput v3, v12, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 440
    iput-object v4, v12, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 442
    :goto_a3
    new-instance v14, Lcom/etherealnymph/courseflow/Sheet;

    if-nez v11, :cond_aa

    const-string v1, "\u6dfb\u52a0\u4e0a\u8bfe\u65f6\u95f4"

    goto :goto_ac

    :cond_aa
    const-string v1, "\u7f16\u8f91\u4e0a\u8bfe\u65f6\u95f4"

    :goto_ac
    const-string v2, "\u652f\u6301\u8de8\u8282\u6b21\u3001\u591a\u5468\u6bb5\u4e0e\u5355\u53cc\u5468"

    invoke-direct {v14, v8, v9, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v1, "\u661f\u671f"

    .line 445
    invoke-virtual {v14, v1}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 446
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    const/16 v2, 0x8

    new-array v2, v2, [Landroid/widget/TextView;

    move v3, v0

    :goto_bf
    const/4 v4, 0x7

    if-gt v3, v4, :cond_f5

    .line 450
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->weekShort(I)Ljava/lang/String;

    move-result-object v5

    iget v6, v12, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    if-ne v6, v3, :cond_cc

    move v6, v0

    goto :goto_cd

    :cond_cc
    move v6, v13

    :goto_cd
    invoke-static {v8, v5, v9, v6}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v5

    .line 451
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x2

    const/high16 v15, 0x3f800000    # 1.0f

    invoke-direct {v6, v13, v7, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    if-ne v3, v4, :cond_dd

    const/4 v4, 0x0

    goto :goto_df

    :cond_dd
    const/high16 v4, 0x40400000    # 3.0f

    .line 453
    :goto_df
    invoke-static {v8, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    iput v4, v6, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 454
    invoke-virtual {v1, v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 455
    aput-object v5, v2, v3

    .line 456
    new-instance v4, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;

    invoke-direct {v4, v12, v3, v2, v9}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/Store$Session;I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;)V

    invoke-virtual {v5, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    add-int/lit8 v3, v3, 0x1

    goto :goto_bf

    .line 461
    :cond_f5
    invoke-virtual {v14, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 463
    iget-object v0, v12, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {v10, v0}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v0

    invoke-static {v13, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    filled-new-array {v0}, [I

    move-result-object v15

    .line 464
    iget-object v0, v12, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    if-eqz v0, :cond_11e

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_111

    goto :goto_11e

    .line 465
    :cond_111
    aget v0, v15, v13

    iget-object v1, v12, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v1

    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result v0

    goto :goto_120

    :cond_11e
    :goto_11e
    aget v0, v15, v13

    .line 466
    :goto_120
    filled-new-array {v0}, [I

    move-result-object v16

    const-string v0, "\u5f00\u59cb\u8282\u6b21"

    .line 468
    invoke-virtual {v14, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 469
    new-instance v0, Landroid/widget/HorizontalScrollView;

    invoke-direct {v0, v8}, Landroid/widget/HorizontalScrollView;-><init>(Landroid/content/Context;)V

    .line 470
    invoke-virtual {v0, v13}, Landroid/view/View;->setHorizontalScrollBarEnabled(Z)V

    .line 471
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 472
    invoke-virtual {v0, v1}, Landroid/widget/HorizontalScrollView;->addView(Landroid/view/View;)V

    .line 473
    iget-object v2, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v7

    new-array v6, v7, [Landroid/widget/TextView;

    move v2, v13

    .line 474
    :goto_141
    iget-object v3, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v3

    const/high16 v4, 0x41480000    # 12.5f

    iget v5, v9, Lcom/etherealnymph/courseflow/Palette;->sub:I

    if-ge v2, v3, :cond_1a2

    add-int/lit8 v3, v2, 0x1

    .line 475
    invoke-static {v3}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v11

    invoke-static {v8, v11, v4, v5, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/16 v5, 0x11

    .line 476
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setGravity(I)V

    .line 477
    iget-object v5, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v5, v2}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/Store$TimeSlot;->span()Ljava/lang/String;

    move-result-object v5

    new-instance v11, Ljava/lang/StringBuilder;

    const-string v13, "\u7b2c "

    invoke-direct {v11, v13}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v11, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v13, " \u8282 "

    invoke-virtual {v11, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v11, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v11}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 478
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v11, 0x42280000    # 42.0f

    invoke-static {v8, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v8, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-direct {v5, v13, v11}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v11, 0x40800000    # 4.0f

    .line 479
    invoke-static {v8, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    iput v11, v5, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 480
    invoke-virtual {v1, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 481
    aput-object v4, v6, v2

    move-object/from16 v11, p3

    move v2, v3

    const/4 v13, 0x0

    goto :goto_141

    .line 483
    :cond_1a2
    invoke-virtual {v14, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u7ed3\u675f\u8282\u6b21"

    .line 485
    invoke-virtual {v14, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 486
    new-instance v11, Landroid/widget/HorizontalScrollView;

    invoke-direct {v11, v8}, Landroid/widget/HorizontalScrollView;-><init>(Landroid/content/Context;)V

    const/4 v0, 0x0

    .line 487
    invoke-virtual {v11, v0}, Landroid/view/View;->setHorizontalScrollBarEnabled(Z)V

    .line 488
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v13

    .line 489
    invoke-virtual {v11, v13}, Landroid/widget/HorizontalScrollView;->addView(Landroid/view/View;)V

    .line 490
    iget-object v0, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    new-array v3, v0, [Landroid/widget/TextView;

    const/4 v1, 0x0

    .line 491
    :goto_1c3
    iget-object v0, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ge v1, v0, :cond_24e

    add-int/lit8 v2, v1, 0x1

    .line 493
    invoke-static {v2}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v0

    move-object/from16 v20, v6

    const/4 v6, 0x0

    invoke-static {v8, v0, v4, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/16 v6, 0x11

    .line 494
    invoke-virtual {v0, v6}, Landroid/widget/TextView;->setGravity(I)V

    .line 495
    new-instance v4, Ljava/lang/StringBuilder;

    const-string v6, "\u7ed3\u675f\u4e8e\u7b2c "

    invoke-direct {v4, v6}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v6, " \u8282"

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v0, v4}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 496
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    move/from16 v18, v2

    const/high16 v6, 0x42280000    # 42.0f

    invoke-static {v8, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    move/from16 v22, v5

    invoke-static {v8, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-direct {v4, v2, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v5, 0x40800000    # 4.0f

    .line 497
    invoke-static {v8, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    iput v2, v4, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 498
    invoke-virtual {v13, v0, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 499
    aput-object v0, v3, v1

    .line 500
    new-instance v4, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;

    move-object v2, v0

    move-object v0, v4

    move-object v10, v2

    move/from16 v17, v18

    move-object v2, v15

    move-object/from16 v18, v3

    move-object/from16 v3, p0

    move/from16 v19, v6

    const/high16 v23, 0x41480000    # 12.5f

    move-object v6, v4

    move-object/from16 v4, v16

    move/from16 v21, v5

    move/from16 v24, v22

    const/16 v22, 0x11

    move-object/from16 v5, v18

    move-object/from16 v25, v13

    move-object/from16 v13, v20

    move-object/from16 v20, v12

    move-object v12, v6

    move-object/from16 v6, p1

    invoke-direct/range {v0 .. v6}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;-><init>(I[ILcom/etherealnymph/courseflow/MainActivity;[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;)V

    invoke-virtual {v10, v12}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    move-object/from16 v10, p2

    move-object v6, v13

    move/from16 v1, v17

    move-object/from16 v3, v18

    move-object/from16 v12, v20

    move/from16 v4, v23

    move/from16 v5, v24

    move-object/from16 v13, v25

    goto/16 :goto_1c3

    :cond_24e
    move-object/from16 v18, v3

    move-object v13, v6

    move-object/from16 v20, v12

    const/4 v10, 0x0

    :goto_254
    if-ge v10, v7, :cond_276

    .line 511
    aget-object v12, v13, v10

    new-instance v6, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;

    move-object v0, v6

    move-object v1, v15

    move v2, v10

    move-object/from16 v3, v16

    move-object v4, v13

    move-object/from16 v5, p1

    move-object v8, v6

    move-object/from16 v6, p0

    move/from16 v17, v7

    move-object/from16 v7, v18

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;-><init>([II[I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;[Landroid/widget/TextView;)V

    invoke-virtual {v12, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    add-int/lit8 v10, v10, 0x1

    move-object/from16 v8, p0

    move/from16 v7, v17

    goto :goto_254

    .line 518
    :cond_276
    invoke-virtual {v14, v11}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const/4 v0, 0x0

    .line 519
    aget v1, v15, v0

    move-object/from16 v2, p0

    invoke-static {v13, v1, v9, v2}, Lcom/etherealnymph/courseflow/Pickers;->paintChips([Landroid/widget/TextView;ILcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;)V

    .line 520
    aget v1, v16, v0

    move-object/from16 v0, v18

    invoke-static {v0, v1, v9, v2}, Lcom/etherealnymph/courseflow/Pickers;->paintChips([Landroid/widget/TextView;ILcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;)V

    const-string v0, "\u5468\u6b21"

    .line 522
    invoke-virtual {v14, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    const-string v0, "\u4f8b\u5982\uff1a1-10, 12-17 \u6216 \u5355\u5468 1-3, 7-13"

    .line 523
    invoke-static {v2, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v1

    .line 524
    invoke-virtual/range {v20 .. v20}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/WeekSpec;->format(Ljava/util/ArrayList;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 525
    invoke-virtual {v14, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 526
    iget v0, v9, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v3, "\u652f\u6301\u5355\u5468 / \u53cc\u5468\uff1b\u7528\u9017\u53f7\u5206\u9694\u591a\u4e2a\u533a\u95f4\u3002"

    const/high16 v4, 0x41280000    # 10.5f

    const/4 v5, 0x0

    invoke-static {v2, v3, v4, v0, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v3, 0x40a00000    # 5.0f

    .line 527
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v0, v5, v3, v5, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 528
    invoke-virtual {v14, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u672c\u65f6\u6bb5\u5730\u70b9\uff08\u53ef\u7559\u7a7a\uff09"

    .line 530
    invoke-virtual {v14, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    const-string v0, "\u7559\u7a7a\u6cbf\u7528\u8bfe\u7a0b\u9ed8\u8ba4\u5730\u70b9\uff0c\u4f8b\u5982 \u6559\u5b66\u697c A201"

    .line 531
    invoke-static {v2, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v7

    move-object/from16 v3, v20

    .line 532
    iget-object v0, v3, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    invoke-virtual {v7, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 533
    invoke-virtual {v14, v7}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u672c\u65f6\u6bb5\u6559\u5e08\uff08\u53ef\u7559\u7a7a\uff09"

    .line 535
    invoke-virtual {v14, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    const-string v0, "\u7559\u7a7a\u6cbf\u7528\u8bfe\u7a0b\u9ed8\u8ba4\u6559\u5e08\uff0c\u591a\u4f4d\u7528\u987f\u53f7\u5206\u9694"

    .line 536
    invoke-static {v2, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v8

    .line 537
    iget-object v0, v3, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    const-string v4, "\u3001"

    invoke-static {v4, v0}, Ljava/lang/String;->join(Ljava/lang/CharSequence;Ljava/lang/Iterable;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v8, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 538
    invoke-virtual {v14, v8}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    if-nez p3, :cond_2eb

    const-string v0, "\u6dfb\u52a0\u8fd9\u4e2a\u65f6\u95f4"

    goto :goto_2ed

    :cond_2eb
    const-string v0, "\u4fdd\u5b58"

    .line 540
    :goto_2ed
    invoke-static {v2, v0, v9}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v11

    .line 541
    new-instance v12, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;

    move-object v0, v12

    move-object/from16 v2, p0

    move-object/from16 v4, p2

    move-object v5, v15

    move-object/from16 v6, v16

    move-object/from16 v9, p4

    move-object v10, v14

    invoke-direct/range {v0 .. v10}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;-><init>(Landroid/widget/EditText;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Vault;[I[ILandroid/widget/EditText;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;Lcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v11, v12}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 567
    invoke-virtual {v14, v11}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 568
    invoke-virtual {v14}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private static openSlotEditor(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;)V
    .registers 19

    move-object/from16 v6, p0

    move-object/from16 v0, p2

    .line 661
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v7

    .line 662
    invoke-virtual/range {p0 .. p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v8

    const/4 v1, 0x1

    const/4 v9, 0x0

    if-nez v0, :cond_12

    move v10, v1

    goto :goto_13

    :cond_12
    move v10, v9

    .line 664
    :goto_13
    new-instance v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    invoke-direct {v11}, Lcom/etherealnymph/courseflow/Store$TimeSlot;-><init>()V

    if-eqz v10, :cond_51

    const-string v0, "slot"

    .line 666
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    .line 667
    iget-object v0, v8, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    add-int/2addr v0, v1

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u7b2c "

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, " \u8282"

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    iput-object v0, v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    .line 668
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    new-instance v2, Lcom/etherealnymph/courseflow/Store$Segment;

    const-string v3, "08:00"

    const-string v4, "09:40"

    invoke-direct {v2, v3, v4}, Lcom/etherealnymph/courseflow/Store$Segment;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_7a

    .line 670
    :cond_51
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iput-object v2, v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    .line 671
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    iput-object v2, v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    .line 672
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_5f
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_7a

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v3, v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    new-instance v4, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v5, v2, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    invoke-direct {v4, v5, v2}, Lcom/etherealnymph/courseflow/Store$Segment;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v3, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_5f

    .line 674
    :cond_7a
    :goto_7a
    new-instance v12, Lcom/etherealnymph/courseflow/Sheet;

    if-eqz v10, :cond_81

    const-string v0, "\u65b0\u5efa\u65f6\u95f4\u6bb5"

    goto :goto_83

    :cond_81
    const-string v0, "\u7f16\u8f91\u65f6\u95f4\u6bb5"

    :goto_83
    const-string v2, "\u4e00\u4e2a\u65f6\u95f4\u6bb5\u53ef\u4ee5\u6709\u591a\u4e2a\u5206\u6bb5\uff0c\u4f8b\u5982 08:00\u201309:40 \u4e0e 10:00\u201311:40"

    invoke-direct {v12, v6, v7, v0, v2}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "\u65f6\u95f4\u6bb5\u540d\u79f0"

    .line 677
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v13

    .line 678
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    invoke-virtual {v13, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string v0, "\u540d\u79f0"

    .line 679
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 680
    invoke-virtual {v12, v13}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u5206\u6bb5"

    .line 682
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 683
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 684
    invoke-virtual {v12, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    new-array v14, v1, [Ljava/lang/Runnable;

    .line 686
    new-instance v15, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;

    move-object v0, v15

    move-object v1, v2

    move-object v2, v11

    move-object/from16 v3, p0

    move-object v4, v7

    move-object v5, v14

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;-><init>(Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/lang/Runnable;)V

    aput-object v15, v14, v9

    .line 735
    invoke-virtual {v15}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->run()V

    const-string v0, "\uff0b \u6dfb\u52a0\u5206\u6bb5"

    .line 737
    iget v1, v7, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v6, v0, v1}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v0

    .line 738
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/16 v2, 0xf

    invoke-direct {v1, v11, v6, v14, v2}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 750
    invoke-virtual {v12, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    if-eqz v10, :cond_d4

    const-string v0, "\u521b\u5efa\u65f6\u95f4\u6bb5"

    goto :goto_d6

    :cond_d4
    const-string v0, "\u4fdd\u5b58"

    .line 752
    :goto_d6
    invoke-static {v6, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v9

    .line 753
    new-instance v14, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;

    move-object v0, v14

    move-object v1, v13

    move-object v2, v8

    move-object v3, v11

    move-object/from16 v4, p0

    move v5, v10

    move-object v6, v12

    move-object/from16 v7, p1

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;-><init>(Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/MainActivity;ZLcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v9, v14}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 789
    invoke-virtual {v12}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v0, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 790
    invoke-virtual {v12}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private static option(Landroid/content/Context;Ljava/lang/String;)I
    .registers 4

    const-string v0, "display"

    const/4 v1, 0x0

    .line 29
    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    .line 33
    invoke-interface {p0, p1, v1}, Landroid/content/SharedPreferences;->getInt(Ljava/lang/String;I)I

    move-result p0

    if-ltz p0, :cond_11

    const/4 p1, 0x4

    if-ge p0, p1, :cond_11

    move v1, p0

    :cond_11
    return v1
.end method

.method private static paintChips([Landroid/widget/TextView;ILcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 11

    if-nez p0, :cond_3

    return-void

    :cond_3
    const/4 v0, 0x0

    move v1, v0

    .line 573
    :goto_5
    array-length v2, p0

    if-ge v1, v2, :cond_50

    if-ne v1, p1, :cond_c

    const/4 v2, 0x1

    goto :goto_d

    :cond_c
    move v2, v0

    .line 575
    :goto_d
    aget-object v3, p0, v1

    if-eqz v2, :cond_14

    iget v4, p2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_16

    :cond_14
    iget v4, p2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    :goto_16
    invoke-virtual {v3, v4}, Landroid/widget/TextView;->setTextColor(I)V

    .line 576
    aget-object v3, p0, v1

    if-eqz v2, :cond_20

    sget-object v4, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    goto :goto_22

    :cond_20
    sget-object v4, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    :goto_22
    invoke-virtual {v3, v4}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    .line 577
    aget-object v3, p0, v1

    const/high16 v4, 0x41300000    # 11.0f

    if-eqz v2, :cond_37

    .line 578
    iget v2, p2, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    iget v5, p2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const v6, 0x3fb33333    # 1.4f

    invoke-static {p3, v2, v5, v6, v4}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v2

    goto :goto_4a

    .line 579
    :cond_37
    iget v2, p2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {p3, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    int-to-float v4, v4

    iget v5, p2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v6, 0xf

    invoke-static {v5, v6}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v5

    invoke-static {p3, v2, v4, v5}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v2

    .line 577
    :goto_4a
    invoke-virtual {v3, v2}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_5

    :cond_50
    return-void
.end method

.method private static parsePeriods(Ljava/lang/String;)[I
    .registers 7

    const/4 v0, 0x0

    if-nez p0, :cond_4

    return-object v0

    :cond_4
    const-string v1, "\u7b2c"

    const-string v2, ""

    .line 242
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\u8282"

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, " "

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const/4 v1, 0x0

    move v2, v1

    .line 244
    :goto_1a
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v3

    if-ge v2, v3, :cond_3d

    .line 245
    invoke-virtual {p0, v2}, Ljava/lang/String;->charAt(I)C

    move-result v3

    const/16 v4, 0x2d

    if-eq v3, v4, :cond_3e

    const/16 v4, 0x2013

    if-eq v3, v4, :cond_3e

    const/16 v4, 0x2014

    if-eq v3, v4, :cond_3e

    const/16 v4, 0x7e

    if-eq v3, v4, :cond_3e

    const v4, 0x81f3

    if-ne v3, v4, :cond_3a

    goto :goto_3e

    :cond_3a
    add-int/lit8 v2, v2, 0x1

    goto :goto_1a

    :cond_3d
    const/4 v2, -0x1

    :cond_3e
    :goto_3e
    const/4 v3, 0x1

    if-gez v2, :cond_47

    .line 255
    :try_start_41
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->parseSmallNumber(Ljava/lang/String;)I

    move-result p0

    move v1, p0

    goto :goto_5b

    .line 258
    :cond_47
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->parseSmallNumber(Ljava/lang/String;)I

    move-result v1

    add-int/2addr v2, v3

    .line 259
    invoke-virtual {p0, v2}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->parseSmallNumber(Ljava/lang/String;)I

    move-result p0

    move v5, v1

    move v1, p0

    move p0, v5

    :goto_5b
    if-lt p0, v3, :cond_75

    if-ge v1, v3, :cond_60

    goto :goto_75

    :cond_60
    const/16 v2, 0xb

    .line 262
    invoke-static {v2, p0}, Ljava/lang/Math;->min(II)I

    move-result p0

    .line 263
    invoke-static {p0, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    invoke-static {v2, v1}, Ljava/lang/Math;->min(II)I

    move-result v1

    sub-int/2addr p0, v3

    sub-int/2addr v1, v3

    .line 264
    filled-new-array {p0, v1}, [I

    move-result-object p0
    :try_end_74
    .catch Ljava/lang/Exception; {:try_start_41 .. :try_end_74} :catch_75

    return-object p0

    :catch_75
    :cond_75
    :goto_75
    return-object v0
.end method

.method private static parseSmallNumber(Ljava/lang/String;)I
    .registers 7

    if-eqz p0, :cond_46

    .line 271
    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_9

    goto :goto_46

    :cond_9
    const-string v0, "\\d+"

    .line 272
    invoke-virtual {p0, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_16

    invoke-static {p0}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result p0

    return p0

    :cond_16
    const/4 v0, 0x0

    move v1, v0

    move v2, v1

    .line 275
    :goto_19
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v3

    if-ge v0, v3, :cond_45

    .line 276
    invoke-virtual {p0, v0}, Ljava/lang/String;->charAt(I)C

    move-result v3

    const-string v4, "\u96f6\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d"

    .line 277
    invoke-virtual {v4, v3}, Ljava/lang/String;->indexOf(I)I

    move-result v4

    const/16 v5, 0x5341

    if-ne v3, v5, :cond_34

    const/4 v2, 0x1

    if-nez v1, :cond_31

    move v1, v2

    :cond_31
    mul-int/lit8 v1, v1, 0xa

    goto :goto_42

    :cond_34
    if-ltz v4, :cond_42

    if-eqz v2, :cond_3d

    .line 283
    rem-int/lit8 v3, v1, 0xa

    if-nez v3, :cond_3d

    goto :goto_3f

    :cond_3d
    if-eqz v2, :cond_41

    :goto_3f
    add-int/2addr v1, v4

    goto :goto_42

    :cond_41
    move v1, v4

    :cond_42
    :goto_42
    add-int/lit8 v0, v0, 0x1

    goto :goto_19

    :cond_45
    return v1

    :cond_46
    :goto_46
    const/4 p0, -0x1

    return p0
.end method

.method private static pending(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;
    .registers 5

    .line 220
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/courseflow/ClockAlarmReceiver;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v1, "courseflow.ACTION_CLOCK"

    .line 221
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "alarm_id"

    .line 222
    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "alarm_repeat_index"

    .line 223
    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 224
    invoke-virtual {v0, p1}, Landroid/content/Intent;->setIdentifier(Ljava/lang/String;)Landroid/content/Intent;

    if-gez p2, :cond_1e

    const/high16 p2, 0x20000000

    goto :goto_20

    :cond_1e
    const/high16 p2, 0x8000000

    .line 226
    :goto_20
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result p1

    const/high16 v1, 0x4000000

    or-int/2addr p2, v1

    invoke-static {p0, p1, v0, p2}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p0

    return-object p0
.end method

.method private static renderSessions(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V
    .registers 21

    move-object/from16 v8, p0

    move-object/from16 v9, p1

    move-object/from16 v10, p2

    move-object/from16 v11, p4

    .line 310
    invoke-virtual/range {p3 .. p3}, Landroid/view/ViewGroup;->removeAllViews()V

    const/4 v0, 0x0

    move v12, v0

    .line 311
    :goto_d
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v1

    if-ge v12, v1, :cond_1b0

    .line 313
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v1, v12}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    move-object v7, v1

    check-cast v7, Lcom/etherealnymph/courseflow/Store$Session;

    .line 314
    iget-object v1, v7, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Store;->slotById(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v1

    .line 315
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v13

    .line 316
    iget v2, v9, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    iget v3, v9, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v4, 0x41600000    # 14.0f

    const/high16 v5, 0x3f800000    # 1.0f

    invoke-static {v8, v2, v3, v5, v4}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v2

    invoke-virtual {v13, v2}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v2, 0x41300000    # 11.0f

    .line 317
    invoke-static {v8, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v3, 0x41100000    # 9.0f

    invoke-static {v8, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x40c00000    # 6.0f

    invoke-static {v8, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v8, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v13, v2, v4, v5, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 318
    iget v2, v7, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->weekShort(I)Ljava/lang/String;

    move-result-object v2

    const/high16 v4, 0x41400000    # 12.0f

    iget v5, v9, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/4 v6, 0x1

    invoke-static {v8, v2, v4, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    const/16 v4, 0x11

    .line 319
    invoke-virtual {v2, v4}, Landroid/widget/TextView;->setGravity(I)V

    .line 320
    iget v4, v9, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    invoke-static {v8, v4, v3}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v3, 0x42000000    # 32.0f

    .line 321
    invoke-static {v8, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v2, v4}, Landroid/widget/TextView;->setMinWidth(I)V

    .line 322
    invoke-static {v8, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 323
    invoke-virtual {v13, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 324
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x41200000    # 10.0f

    .line 325
    invoke-static {v8, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v2, v4, v0, v0, v0}, Landroid/view/View;->setPadding(IIII)V

    .line 326
    invoke-static {v10, v7}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result v4

    if-nez v1, :cond_96

    const-string v5, "\u65f6\u95f4\u6bb5\u5df2\u5220\u9664"

    goto :goto_9a

    .line 327
    :cond_96
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Store$TimeSlot;->span()Ljava/lang/String;

    move-result-object v5

    :goto_9a
    if-eqz v1, :cond_b8

    if-ltz v4, :cond_b8

    .line 328
    iget-object v1, v7, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v1

    if-eq v4, v1, :cond_b8

    .line 329
    iget-object v1, v10, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1, v4}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Store$TimeSlot;->span()Ljava/lang/String;

    move-result-object v1

    const-string v4, " \u2013 "

    .line 0
    invoke-static {v5, v4, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    .line 331
    :cond_b8
    invoke-static {v10, v7}, Lcom/etherealnymph/courseflow/Store;->sessionSlotLabel(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v1

    const-string v4, "  \u00b7  "

    .line 0
    invoke-static {v1, v4, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    const/high16 v4, 0x41480000    # 12.5f

    .line 331
    iget v5, v9, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v8, v1, v4, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    invoke-virtual {v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 172
    invoke-virtual {v7}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v1

    .line 116
    invoke-static {v1}, Lcom/etherealnymph/courseflow/WeekSpec;->format(Ljava/util/ArrayList;)Ljava/lang/String;

    move-result-object v1

    .line 117
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_de

    const-string v1, "\u672a\u8bbe\u7f6e\u5468\u6b21"

    goto :goto_e4

    :cond_de
    const-string v4, " \u5468"

    invoke-virtual {v1, v4}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    :goto_e4
    const/high16 v4, 0x41280000    # 10.5f

    .line 333
    iget v5, v9, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v8, v1, v4, v5, v0}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/high16 v4, 0x40000000    # 2.0f

    .line 334
    invoke-static {v8, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v1, v0, v6, v0, v0}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 335
    invoke-virtual {v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 336
    invoke-static {v11, v7}, Lcom/etherealnymph/courseflow/Store;->effectiveLocation(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v1

    .line 337
    invoke-static {v11, v7}, Lcom/etherealnymph/courseflow/Store;->teacherLine(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v6

    .line 338
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v14

    if-eqz v14, :cond_10c

    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v14

    if-nez v14, :cond_13a

    .line 339
    :cond_10c
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v14

    const-string v15, ""

    if-eqz v14, :cond_116

    move-object v14, v15

    goto :goto_117

    :cond_116
    move-object v14, v1

    .line 340
    :goto_117
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_126

    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_124

    goto :goto_126

    :cond_124
    const-string v15, " \u00b7 "

    .line 0
    :cond_126
    :goto_126
    invoke-static {v14, v15, v6}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 340
    iget v6, v9, Lcom/etherealnymph/courseflow/Palette;->sub:I

    .line 339
    invoke-static {v8, v1, v3, v6, v0}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    .line 342
    invoke-static {v8, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v1, v0, v3, v0, v0}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 343
    invoke-virtual {v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 345
    :cond_13a
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v3, -0x2

    const/high16 v4, 0x3f800000    # 1.0f

    invoke-direct {v1, v0, v3, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v13, v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v1, 0x7f03000c

    .line 346
    invoke-static {v8, v1, v5, v9, v0}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v14

    const-string v0, "\u5220\u9664\u8fd9\u4e2a\u4e0a\u8bfe\u65f6\u95f4"

    .line 347
    invoke-virtual {v14, v0}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 348
    new-instance v15, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;

    move-object v0, v15

    move v1, v12

    move-object/from16 v2, p3

    move-object/from16 v3, p0

    move-object/from16 v4, p1

    move-object/from16 v5, p4

    move-object/from16 v6, p2

    invoke-direct/range {v0 .. v6}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda2;-><init>(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;)V

    invoke-virtual {v14, v15}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 357
    invoke-virtual {v13, v14}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/4 v0, 0x1

    .line 358
    invoke-virtual {v13, v0}, Landroid/view/View;->setClickable(Z)V

    .line 359
    iget v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u7f16\u8f91 "

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, " \u7684\u4e0a\u8bfe\u65f6\u95f4"

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v13, v0}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 360
    new-instance v14, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;

    move-object v0, v14

    move v1, v12

    move-object/from16 v2, p3

    move-object v6, v7

    move-object/from16 v7, p2

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda3;-><init>(ILandroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Vault;)V

    invoke-virtual {v13, v14}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 370
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x1

    const/4 v2, -0x2

    invoke-direct {v0, v1, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v1, 0x40e00000    # 7.0f

    .line 372
    invoke-static {v8, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    iput v1, v0, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    move-object/from16 v1, p3

    .line 373
    invoke-virtual {v1, v13, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v12, v12, 0x1

    const/4 v0, 0x0

    goto/16 :goto_d

    :cond_1b0
    return-void
.end method

.method private static renderSwatches(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V
    .registers 15

    .line 287
    invoke-virtual {p2}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 288
    sget-object v0, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    const/4 v1, 0x0

    move v2, v1

    :goto_7
    const/16 v3, 0x8

    if-ge v2, v3, :cond_70

    aget v6, v0, v2

    .line 289
    new-instance v3, Landroid/widget/FrameLayout;

    invoke-direct {v3, p0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 290
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v5, 0x42180000    # 38.0f

    invoke-static {p0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v7, 0x3f800000    # 1.0f

    invoke-direct {v4, v1, v5, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 291
    new-instance v4, Landroid/view/View;

    invoke-direct {v4, p0}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 292
    iget v5, p3, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    const/4 v7, 0x1

    if-ne v5, v6, :cond_2e

    move v5, v7

    goto :goto_2f

    :cond_2e
    move v5, v1

    :goto_2f
    if-eqz v5, :cond_34

    .line 293
    iget v8, p1, Lcom/etherealnymph/courseflow/Palette;->ink:I

    goto :goto_35

    :cond_34
    move v8, v1

    :goto_35
    if-eqz v5, :cond_3a

    const/high16 v5, 0x40200000    # 2.5f

    goto :goto_3b

    :cond_3a
    const/4 v5, 0x0

    :goto_3b
    const/high16 v9, 0x41800000    # 16.0f

    invoke-static {p0, v6, v8, v5, v9}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 295
    new-instance v5, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v8, 0x41e00000    # 28.0f

    invoke-static {p0, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {p0, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-direct {v5, v9, v8}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v8, 0x11

    .line 296
    iput v8, v5, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 297
    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 298
    invoke-virtual {v3, v7}, Landroid/view/View;->setClickable(Z)V

    .line 299
    new-instance v10, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;

    move-object v4, v10

    move-object v5, p3

    move-object v7, p0

    move-object v8, p1

    move-object v9, p2

    invoke-direct/range {v4 .. v9}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda5;-><init>(Lcom/etherealnymph/courseflow/Store$Course;ILcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Landroid/widget/LinearLayout;)V

    invoke-virtual {v3, v10}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 303
    invoke-virtual {p2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    add-int/lit8 v2, v2, 0x1

    goto :goto_7

    :cond_70
    return-void
.end method

.method private static requestCode(Ljava/lang/String;)I
    .registers 3

    const/4 v0, 0x1

    if-nez p0, :cond_4

    return v0

    .line 247
    :cond_4
    invoke-virtual {p0}, Ljava/lang/String;->hashCode()I

    move-result p0

    const v1, 0x7fffffff

    and-int/2addr p0, v1

    const v1, 0x77359400

    .line 248
    rem-int/2addr p0, v1

    add-int/2addr p0, v0

    return p0
.end method

.method public static rescheduleAll(Landroid/content/Context;)V
    .registers 2

    .line 146
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->ensureChannel(Landroid/content/Context;)V

    .line 147
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Pickers;->restoreFuture(Landroid/content/Context;Ljava/lang/Iterable;)V

    return-void
.end method

.method static restoreFuture(Landroid/content/Context;Ljava/lang/Iterable;)V
    .registers 12

    .line 153
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    .line 154
    invoke-interface {p1}, Ljava/lang/Iterable;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :cond_8
    :goto_8
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_45

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 155
    iget-boolean v3, v2, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v3, :cond_19

    goto :goto_8

    .line 156
    :cond_19
    iget-wide v3, v2, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    cmp-long v5, v3, v0

    if-lez v5, :cond_24

    const-string v5, "start"

    invoke-static {p0, v2, v5, v3, v4}, Lcom/etherealnymph/courseflow/Pickers;->scheduleOne(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;J)V

    .line 157
    :cond_24
    iget-wide v3, v2, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v5, v3, v0

    if-lez v5, :cond_8

    const-string v5, "due"

    .line 158
    invoke-static {p0, v2, v5, v3, v4}, Lcom/etherealnymph/courseflow/Pickers;->scheduleOne(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;J)V

    .line 159
    iget-wide v3, v2, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    iget v5, v2, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    int-to-long v6, v5

    const-wide/32 v8, 0xea60

    mul-long/2addr v6, v8

    sub-long/2addr v3, v6

    if-lez v5, :cond_8

    cmp-long v5, v3, v0

    if-lez v5, :cond_8

    const-string v5, "advance"

    .line 161
    invoke-static {p0, v2, v5, v3, v4}, Lcom/etherealnymph/courseflow/Pickers;->scheduleOne(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;J)V

    goto :goto_8

    :cond_45
    return-void
.end method

.method private static row(Landroid/widget/LinearLayout;Ljava/lang/String;[Ljava/lang/String;I)Landroid/widget/Spinner;
    .registers 10

    .line 81
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 82
    new-instance v1, Landroid/widget/TextView;

    invoke-direct {v1, v0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 83
    invoke-virtual {v1, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 84
    sget-object v2, Landroid/graphics/Typeface;->DEFAULT_BOLD:Landroid/graphics/Typeface;

    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    const/high16 v2, 0x41600000    # 14.0f

    .line 85
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextSize(F)V

    .line 51
    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v2

    invoke-virtual {v2}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v2

    iget v2, v2, Landroid/content/res/Configuration;->uiMode:I

    const/16 v3, 0x30

    and-int/2addr v2, v3

    const/16 v4, 0x20

    const/4 v5, 0x0

    if-ne v2, v4, :cond_2a

    const/4 v2, 0x1

    goto :goto_2b

    :cond_2a
    move v2, v5

    :goto_2b
    if-eqz v2, :cond_31

    const v2, -0x6e3401

    goto :goto_34

    :cond_31
    const v2, -0xdda557

    .line 86
    :goto_34
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextColor(I)V

    const/16 v2, 0xc

    .line 87
    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v2

    invoke-virtual {v1, v5, v2, v5, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 88
    invoke-virtual {p0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 89
    new-instance v2, Landroid/widget/Spinner;

    invoke-direct {v2, v0, v5}, Landroid/widget/Spinner;-><init>(Landroid/content/Context;I)V

    .line 90
    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v4

    invoke-virtual {v2, v4}, Landroid/view/View;->setId(I)V

    .line 91
    invoke-virtual {v2}, Landroid/view/View;->getId()I

    move-result v4

    invoke-virtual {v1, v4}, Landroid/view/View;->setLabelFor(I)V

    .line 92
    invoke-virtual {v2, p1}, Landroid/widget/Spinner;->setPrompt(Ljava/lang/CharSequence;)V

    .line 93
    new-instance p1, Landroid/widget/ArrayAdapter;

    const v1, 0x1090008

    invoke-direct {p1, v0, v1, p2}, Landroid/widget/ArrayAdapter;-><init>(Landroid/content/Context;I[Ljava/lang/Object;)V

    const p2, 0x1090009

    .line 94
    invoke-virtual {p1, p2}, Landroid/widget/ArrayAdapter;->setDropDownViewResource(I)V

    .line 95
    invoke-virtual {v2, p1}, Landroid/widget/Spinner;->setAdapter(Landroid/widget/SpinnerAdapter;)V

    .line 96
    invoke-virtual {v2, p3}, Landroid/widget/AdapterView;->setSelection(I)V

    .line 97
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result p1

    invoke-virtual {v2, p1}, Landroid/view/View;->setMinimumHeight(I)V

    const/4 p1, -0x1

    const/4 p2, -0x2

    .line 98
    invoke-virtual {p0, v2, p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;II)V

    return-object v2
.end method

.method public static schedule(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V
    .registers 6

    if-nez p1, :cond_3

    return-void

    .line 65
    :cond_3
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-nez v0, :cond_b

    .line 66
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return-void

    .line 69
    :cond_b
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->nextTrigger(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)J

    move-result-wide v0

    const-wide/16 v2, 0x0

    cmp-long v2, v0, v2

    if-lez v2, :cond_1a

    const/4 v2, 0x0

    .line 70
    invoke-static {p0, p1, v2, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->scheduleAt(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;IJ)V

    goto :goto_34

    .line 71
    :cond_1a
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    const/4 v0, -0x1

    .line 211
    invoke-static {p0, p1, v0}, Lcom/etherealnymph/courseflow/Pickers;->pending(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object p1

    if-nez p1, :cond_24

    goto :goto_34

    .line 213
    :cond_24
    const-class v0, Landroid/app/AlarmManager;

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/AlarmManager;

    if-eqz p0, :cond_31

    .line 214
    invoke-virtual {p0, p1}, Landroid/app/AlarmManager;->cancel(Landroid/app/PendingIntent;)V

    .line 215
    :cond_31
    invoke-virtual {p1}, Landroid/app/PendingIntent;->cancel()V

    :goto_34
    return-void
.end method

.method public static schedule(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 8

    if-eqz p1, :cond_2e

    .line 77
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v0, :cond_7

    goto :goto_2e

    :cond_7
    const-string v0, "start"

    .line 81
    iget-wide v1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    invoke-static {p0, p1, v0, v1, v2}, Lcom/etherealnymph/courseflow/Pickers;->scheduleOne(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;J)V

    const-string v0, "due"

    .line 82
    iget-wide v1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    invoke-static {p0, p1, v0, v1, v2}, Lcom/etherealnymph/courseflow/Pickers;->scheduleOne(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;J)V

    .line 84
    iget-wide v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-wide/16 v2, 0x0

    cmp-long v4, v0, v2

    if-lez v4, :cond_28

    iget v4, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    if-lez v4, :cond_28

    int-to-long v2, v4

    const-wide/32 v4, 0xea60

    mul-long/2addr v2, v4

    sub-long v2, v0, v2

    :cond_28
    const-string v0, "advance"

    .line 87
    invoke-static {p0, p1, v0, v2, v3}, Lcom/etherealnymph/courseflow/Pickers;->scheduleOne(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;J)V

    return-void

    :cond_2e
    :goto_2e
    if-eqz p1, :cond_33

    .line 78
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    :cond_33
    return-void
.end method

.method public static scheduleAll(Landroid/content/Context;)V
    .registers 4

    .line 56
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->ensureChannel$1(Landroid/content/Context;)V

    .line 57
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    .line 58
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :cond_f
    :goto_f
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_23

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 59
    iget-boolean v2, v1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-eqz v2, :cond_f

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    goto :goto_f

    :cond_23
    return-void
.end method

.method private static scheduleAt(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;IJ)V
    .registers 9

    const-string v0, "alarm"

    .line 86
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/AlarmManager;

    if-eqz v0, :cond_68

    const-wide/16 v1, 0x0

    cmp-long v1, p3, v1

    if-gtz v1, :cond_11

    goto :goto_68

    .line 88
    :cond_11
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-static {p0, v1, p2}, Lcom/etherealnymph/courseflow/Pickers;->pending(Landroid/content/Context;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object p2

    .line 89
    new-instance v1, Landroid/content/Intent;

    const-class v2, Lcom/etherealnymph/courseflow/AlarmActivity;

    invoke-direct {v1, p0, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v2, "alarm_id"

    .line 90
    iget-object v3, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const/high16 v2, 0x14000000

    .line 91
    invoke-virtual {v1, v2}, Landroid/content/Intent;->setFlags(I)Landroid/content/Intent;

    .line 92
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, "show"

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 93
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result p1

    const/high16 v2, 0xc000000

    .line 92
    invoke-static {p0, p1, v1, v2}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p0

    .line 98
    :try_start_47
    new-instance p1, Landroid/app/AlarmManager$AlarmClockInfo;

    invoke-direct {p1, p3, p4, p0}, Landroid/app/AlarmManager$AlarmClockInfo;-><init>(JLandroid/app/PendingIntent;)V

    invoke-virtual {v0, p1, p2}, Landroid/app/AlarmManager;->setAlarmClock(Landroid/app/AlarmManager$AlarmClockInfo;Landroid/app/PendingIntent;)V
    :try_end_4f
    .catch Ljava/lang/Exception; {:try_start_47 .. :try_end_4f} :catch_50

    return-void

    :catch_50
    const/4 p0, 0x0

    .line 103
    :try_start_51
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1f

    if-lt p1, v1, :cond_61

    invoke-static {v0}, Lcom/etherealnymph/courseflow/AlarmScheduler$$ExternalSyntheticApiModelOutline0;->m(Landroid/app/AlarmManager;)Z

    move-result p1

    if-nez p1, :cond_61

    .line 104
    invoke-virtual {v0, p0, p3, p4, p2}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V

    goto :goto_68

    .line 106
    :cond_61
    invoke-virtual {v0, p0, p3, p4, p2}, Landroid/app/AlarmManager;->setExactAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_64
    .catch Ljava/lang/Exception; {:try_start_51 .. :try_end_64} :catch_65

    goto :goto_68

    .line 110
    :catch_65
    :try_start_65
    invoke-virtual {v0, p0, p3, p4, p2}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_68
    .catch Ljava/lang/Exception; {:try_start_65 .. :try_end_68} :catch_68

    :catch_68
    :cond_68
    :goto_68
    return-void
.end method

.method private static scheduleOne(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;J)V
    .registers 7

    const-wide/16 v0, 0x0

    cmp-long v0, p3, v0

    if-gtz v0, :cond_2c

    .line 92
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/courseflow/Pickers;->cancelAlarm(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V

    const-string p3, "notification"

    .line 94
    invoke-virtual {p0, p3}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/NotificationManager;

    if-eqz p0, :cond_2b

    .line 95
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    new-instance p3, Ljava/lang/StringBuilder;

    invoke-direct {p3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {p3, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result p1

    invoke-virtual {p0, p1}, Landroid/app/NotificationManager;->cancel(I)V

    :cond_2b
    return-void

    .line 100
    :cond_2c
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    cmp-long v0, p3, v0

    if-gtz v0, :cond_38

    .line 101
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/courseflow/Pickers;->cancelAlarm(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V

    return-void

    :cond_38
    const-string v0, "alarm"

    .line 104
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/AlarmManager;

    if-nez v0, :cond_43

    return-void

    .line 106
    :cond_43
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    const/high16 v1, 0x8000000

    invoke-static {p0, p1, p2, v1}, Lcom/etherealnymph/courseflow/Pickers;->alarmIntent(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;I)Landroid/app/PendingIntent;

    move-result-object p0

    const/4 p1, 0x0

    .line 108
    :try_start_4c
    sget p2, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1f

    if-lt p2, v1, :cond_5c

    invoke-static {v0}, Lcom/etherealnymph/courseflow/AlarmScheduler$$ExternalSyntheticApiModelOutline0;->m(Landroid/app/AlarmManager;)Z

    move-result p2

    if-nez p2, :cond_5c

    .line 109
    invoke-virtual {v0, p1, p3, p4, p0}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V

    goto :goto_63

    .line 111
    :cond_5c
    invoke-virtual {v0, p1, p3, p4, p0}, Landroid/app/AlarmManager;->setExactAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_5f
    .catch Ljava/lang/SecurityException; {:try_start_4c .. :try_end_5f} :catch_60
    .catch Ljava/lang/Exception; {:try_start_4c .. :try_end_5f} :catch_63

    goto :goto_63

    .line 115
    :catch_60
    :try_start_60
    invoke-virtual {v0, p1, p3, p4, p0}, Landroid/app/AlarmManager;->setAndAllowWhileIdle(IJLandroid/app/PendingIntent;)V
    :try_end_63
    .catch Ljava/lang/Exception; {:try_start_60 .. :try_end_63} :catch_63

    :catch_63
    :goto_63
    return-void
.end method

.method public static scheduleRepeat(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;I)V
    .registers 9

    .line 75
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-nez v0, :cond_5

    goto :goto_25

    .line 76
    :cond_5
    iget v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    const/4 v1, 0x1

    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    if-lt p2, v0, :cond_12

    .line 77
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return-void

    .line 80
    :cond_12
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    iget v0, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    .line 81
    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    int-to-long v0, v0

    const-wide/32 v4, 0xea60

    mul-long/2addr v0, v4

    add-long/2addr v0, v2

    .line 82
    invoke-static {p0, p1, p2, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->scheduleAt(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;IJ)V

    :goto_25
    return-void
.end method

.method private static sessionsOverlap(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Session;)Z
    .registers 9

    .line 405
    iget v0, p1, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    iget v1, p2, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    const/4 v2, 0x0

    if-eq v0, v1, :cond_8

    return v2

    .line 406
    :cond_8
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v0

    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v1

    const/4 v3, 0x1

    move v4, v3

    :goto_12
    const/16 v5, 0x3c

    if-gt v4, v5, :cond_27

    .line 104
    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/WeekSpec;->covers(Ljava/util/ArrayList;I)Z

    move-result v5

    if-eqz v5, :cond_24

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/WeekSpec;->covers(Ljava/util/ArrayList;I)Z

    move-result v5

    if-eqz v5, :cond_24

    move v0, v3

    goto :goto_2a

    :cond_24
    add-int/lit8 v4, v4, 0x1

    goto :goto_12

    .line 406
    :cond_27
    sget v0, Lcom/etherealnymph/courseflow/WeekSpec;->$r8$clinit:I

    move v0, v2

    :goto_2a
    if-nez v0, :cond_2d

    return v2

    .line 407
    :cond_2d
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v0

    .line 408
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result p1

    .line 409
    iget-object v1, p2, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v1

    .line 410
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result p0

    if-gt v0, p0, :cond_46

    if-gt v1, p1, :cond_46

    move v2, v3

    :cond_46
    return v2
.end method

.method static show(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 11

    .line 103
    new-instance v0, Landroid/app/AlertDialog$Builder;

    const v1, 0x7f050002

    invoke-direct {v0, p0, v1}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const v1, 0x7f030001

    .line 104
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setIcon(I)Landroid/app/AlertDialog$Builder;

    .line 105
    invoke-virtual {v0}, Landroid/app/AlertDialog$Builder;->getContext()Landroid/content/Context;

    move-result-object v1

    .line 106
    new-instance v2, Landroid/widget/ScrollView;

    invoke-direct {v2, v1}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    .line 107
    new-instance v3, Landroid/widget/LinearLayout;

    invoke-direct {v3, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v4, 0x1

    .line 108
    invoke-virtual {v3, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v4, 0x18

    .line 109
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v5

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v4

    const/16 v6, 0x8

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v6

    const/4 v7, 0x0

    invoke-virtual {v3, v5, v7, v4, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 110
    invoke-virtual {v2, v3}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 111
    sget-object v4, Lcom/etherealnymph/courseflow/Pickers;->FONTS:[Ljava/lang/String;

    const-string v5, "font"

    invoke-static {p0, v5}, Lcom/etherealnymph/courseflow/Pickers;->option(Landroid/content/Context;Ljava/lang/String;)I

    move-result v5

    const-string v6, "\u5b57\u4f53\u5927\u5c0f"

    invoke-static {v3, v6, v4, v5}, Lcom/etherealnymph/courseflow/Pickers;->row(Landroid/widget/LinearLayout;Ljava/lang/String;[Ljava/lang/String;I)Landroid/widget/Spinner;

    move-result-object v4

    .line 112
    sget-object v5, Lcom/etherealnymph/courseflow/Pickers;->SIZES:[Ljava/lang/String;

    const-string v6, "width"

    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Pickers;->option(Landroid/content/Context;Ljava/lang/String;)I

    move-result v6

    const-string v8, "\u9ed8\u8ba4\u7a97\u53e3\u5927\u5c0f"

    invoke-static {v3, v8, v5, v6}, Lcom/etherealnymph/courseflow/Pickers;->row(Landroid/widget/LinearLayout;Ljava/lang/String;[Ljava/lang/String;I)Landroid/widget/Spinner;

    move-result-object v5

    .line 113
    new-instance v6, Landroid/widget/TextView;

    invoke-direct {v6, v1}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const-string v8, "\u7a97\u53e3\u5927\u5c0f\u9650\u5236\u5185\u5bb9\u5bbd\u5ea6\uff0c\u5c0f\u5c4f\u5e55\u4f1a\u81ea\u52a8\u9002\u914d\u3002\u4fdd\u5b58\u540e\u91cd\u65b0\u52a0\u8f7d\u3002"

    .line 114
    invoke-virtual {v6, v8}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/high16 v8, 0x41500000    # 13.0f

    .line 115
    invoke-virtual {v6, v8}, Landroid/widget/TextView;->setTextSize(F)V

    const/16 v8, 0xa

    .line 116
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v8

    const/4 v9, 0x6

    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v9

    invoke-virtual {v6, v7, v8, v7, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 117
    invoke-virtual {v3, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v3, "\u663e\u793a\u8bbe\u7f6e"

    .line 118
    invoke-virtual {v0, v3}, Landroid/app/AlertDialog$Builder;->setTitle(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    invoke-virtual {v0, v2}, Landroid/app/AlertDialog$Builder;->setView(Landroid/view/View;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const-string v2, "\u53d6\u6d88"

    const/4 v3, 0x0

    .line 119
    invoke-virtual {v0, v2, v3}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v2, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;

    invoke-direct {v2, p0, v4, v5}, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Landroid/widget/Spinner;Landroid/widget/Spinner;)V

    const-string p0, "\u4fdd\u5b58"

    .line 120
    invoke-virtual {v0, p0, v2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 125
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    move-result-object p0

    .line 126
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v0

    if-eqz v0, :cond_b5

    .line 127
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object p0

    const/16 v0, 0x1cc

    invoke-static {v1, v0}, Lcom/etherealnymph/courseflow/Pickers;->dp(Landroid/content/Context;I)I

    move-result v0

    .line 128
    invoke-virtual {v1}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v1

    iget v1, v1, Landroid/util/DisplayMetrics;->widthPixels:I

    .line 127
    invoke-static {v0, v1}, Ljava/lang/Math;->min(II)I

    move-result v0

    const/4 v1, -0x2

    invoke-virtual {p0, v0, v1}, Landroid/view/Window;->setLayout(II)V

    :cond_b5
    return-void
.end method

.method public static showNotification(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V
    .registers 15

    .line 173
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_7

    return-void

    .line 174
    :cond_7
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->ensureChannel(Landroid/content/Context;)V

    const-string v0, "notification"

    .line 175
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/NotificationManager;

    if-nez v0, :cond_15

    return-void

    .line 178
    :cond_15
    new-instance v1, Landroid/content/Intent;

    const-class v2, Lcom/etherealnymph/courseflow/MainActivity;

    invoke-direct {v1, p0, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v2, "open_tab"

    const/4 v3, 0x3

    .line 179
    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    .line 180
    iget-object v2, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    const-string v3, "todo_id"

    invoke-virtual {v1, v3, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const/high16 v2, 0x14000000

    .line 181
    invoke-virtual {v1, v2}, Landroid/content/Intent;->setFlags(I)Landroid/content/Intent;

    .line 182
    iget-object v2, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v2, "open"

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result v2

    const/high16 v4, 0xc000000

    invoke-static {p0, v2, v1, v4}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v1

    .line 185
    new-instance v2, Landroid/content/Intent;

    const-class v5, Lcom/etherealnymph/courseflow/TodoAlarmReceiver;

    invoke-direct {v2, p0, v5}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v5, "courseflow.ACTION_TODO_DONE"

    .line 186
    invoke-virtual {v2, v5}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    .line 187
    iget-object v5, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    invoke-virtual {v2, v3, v5}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 188
    iget-object v3, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v3, "done"

    invoke-virtual {v5, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result v3

    invoke-static {p0, v3, v2, v4}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v2

    const-string v3, "advance"

    .line 191
    invoke-virtual {v3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    .line 192
    iget-object v4, p1, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    if-eqz v4, :cond_93

    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_8c

    goto :goto_93

    .line 194
    :cond_8c
    iget-object v4, p1, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    goto :goto_9a

    :cond_93
    :goto_93
    if-eqz v3, :cond_98

    const-string v4, "\u8ddd\u79bb\u622a\u6b62\u8fd8\u6709\u4e00\u6bb5\u65f6\u95f4\uff0c\u63d0\u524d\u51c6\u5907\u4e00\u4e0b\u3002"

    goto :goto_9a

    :cond_98
    const-string v4, "\u65f6\u95f4\u5230\u4e86\uff0c\u8bb0\u5f97\u5b8c\u6210\u8fd9\u4ef6\u4e8b\u3002"

    :goto_9a
    const-string v5, "start"

    .line 195
    invoke-virtual {v5, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v3, :cond_a5

    const-string v6, "\u63d0\u524d\u63d0\u9192 \u00b7 "

    goto :goto_ac

    :cond_a5
    if-eqz v5, :cond_aa

    const-string v6, "\u5f00\u59cb\u63d0\u9192 \u00b7 "

    goto :goto_ac

    :cond_aa
    const-string v6, "\u622a\u6b62\u63d0\u9192 \u00b7 "

    .line 196
    :goto_ac
    iget-object v7, p1, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v8, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    if-eqz v3, :cond_c6

    .line 197
    iget-boolean v7, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceAlarm:Z

    if-eqz v7, :cond_c6

    const-string v7, "courseflow_todo_alarm"

    goto :goto_c8

    :cond_c6
    const-string v7, "courseflow_todos"

    .line 198
    :goto_c8
    new-instance v8, Landroid/app/Notification$Builder;

    invoke-direct {v8, p0, v7}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    const v7, 0x7f030017

    .line 199
    invoke-virtual {v8, v7}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    move-result-object v7

    .line 200
    invoke-virtual {v7, v6}, Landroid/app/Notification$Builder;->setContentTitle(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object v6

    .line 201
    invoke-virtual {v6, v4}, Landroid/app/Notification$Builder;->setContentText(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    move-result-object v6

    new-instance v7, Landroid/app/Notification$BigTextStyle;

    invoke-direct {v7}, Landroid/app/Notification$BigTextStyle;-><init>()V

    .line 202
    invoke-virtual {v7, v4}, Landroid/app/Notification$BigTextStyle;->bigText(Ljava/lang/CharSequence;)Landroid/app/Notification$BigTextStyle;

    move-result-object v4

    invoke-virtual {v6, v4}, Landroid/app/Notification$Builder;->setStyle(Landroid/app/Notification$Style;)Landroid/app/Notification$Builder;

    move-result-object v4

    const v6, -0xf0859c

    .line 203
    invoke-virtual {v4, v6}, Landroid/app/Notification$Builder;->setColor(I)Landroid/app/Notification$Builder;

    move-result-object v4

    const/4 v6, 0x1

    .line 204
    invoke-virtual {v4, v6}, Landroid/app/Notification$Builder;->setAutoCancel(Z)Landroid/app/Notification$Builder;

    move-result-object v4

    if-eqz v3, :cond_fe

    .line 205
    iget-boolean v7, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceAlarm:Z

    if-eqz v7, :cond_fe

    const-string v7, "alarm"

    goto :goto_100

    :cond_fe
    const-string v7, "reminder"

    :goto_100
    invoke-virtual {v4, v7}, Landroid/app/Notification$Builder;->setCategory(Ljava/lang/String;)Landroid/app/Notification$Builder;

    move-result-object v4

    .line 207
    invoke-virtual {v4, v6}, Landroid/app/Notification$Builder;->setPriority(I)Landroid/app/Notification$Builder;

    move-result-object v4

    const/4 v7, 0x0

    .line 208
    invoke-virtual {v4, v7}, Landroid/app/Notification$Builder;->setVisibility(I)Landroid/app/Notification$Builder;

    move-result-object v4

    .line 209
    invoke-virtual {v4, v1}, Landroid/app/Notification$Builder;->setContentIntent(Landroid/app/PendingIntent;)Landroid/app/Notification$Builder;

    move-result-object v1

    .line 210
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v7

    invoke-virtual {v1, v7, v8}, Landroid/app/Notification$Builder;->setWhen(J)Landroid/app/Notification$Builder;

    move-result-object v1

    .line 211
    invoke-virtual {v1, v6}, Landroid/app/Notification$Builder;->setShowWhen(Z)Landroid/app/Notification$Builder;

    move-result-object v1

    new-instance v4, Landroid/app/Notification$Action$Builder;

    const v6, 0x7f030007

    .line 213
    invoke-static {p0, v6}, Landroid/graphics/drawable/Icon;->createWithResource(Landroid/content/Context;I)Landroid/graphics/drawable/Icon;

    move-result-object p0

    const-string v6, "\u6807\u8bb0\u5b8c\u6210"

    invoke-direct {v4, p0, v6, v2}, Landroid/app/Notification$Action$Builder;-><init>(Landroid/graphics/drawable/Icon;Ljava/lang/CharSequence;Landroid/app/PendingIntent;)V

    .line 214
    invoke-virtual {v4}, Landroid/app/Notification$Action$Builder;->build()Landroid/app/Notification$Action;

    move-result-object p0

    .line 212
    invoke-virtual {v1, p0}, Landroid/app/Notification$Builder;->addAction(Landroid/app/Notification$Action;)Landroid/app/Notification$Builder;

    move-result-object p0

    const-wide/16 v1, 0x0

    if-eqz v3, :cond_146

    .line 215
    iget-wide v6, p1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    iget v4, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    int-to-long v8, v4

    const-wide/32 v10, 0xea60

    mul-long/2addr v8, v10

    sub-long/2addr v6, v8

    invoke-static {v1, v2, v6, v7}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v6

    goto :goto_14d

    :cond_146
    if-eqz v5, :cond_14b

    .line 216
    iget-wide v6, p1, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    goto :goto_14d

    :cond_14b
    iget-wide v6, p1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    :goto_14d
    cmp-long v1, v6, v1

    if-lez v1, :cond_18f

    if-eqz v3, :cond_172

    .line 219
    iget v1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    iget-wide v2, p1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Dates;->dueLabel(J)Ljava/lang/String;

    move-result-object v2

    new-instance v3, Ljava/lang/StringBuilder;

    const-string v4, "\u63d0\u524d "

    invoke-direct {v3, v4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, " \u5206\u949f \u00b7 \u622a\u6b62 "

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    goto :goto_18c

    :cond_172
    if-eqz v5, :cond_177

    const-string v1, "\u5f00\u59cb "

    goto :goto_179

    :cond_177
    const-string v1, "\u622a\u6b62 "

    .line 220
    :goto_179
    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Dates;->dueLabel(J)Ljava/lang/String;

    move-result-object v2

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    .line 221
    :goto_18c
    invoke-virtual {p0, v1}, Landroid/app/Notification$Builder;->setSubText(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    .line 223
    :cond_18f
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->requestCode(Ljava/lang/String;)I

    move-result p1

    invoke-virtual {p0}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;

    move-result-object p0

    invoke-virtual {v0, p1, p0}, Landroid/app/NotificationManager;->notify(ILandroid/app/Notification;)V

    return-void
.end method

.method public static slotManager(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 12

    .line 586
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v7

    .line 587
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v2

    .line 588
    new-instance v8, Lcom/etherealnymph/courseflow/Sheet;

    const-string v0, "\u65f6\u95f4\u6bb5"

    const-string v1, "\u4e00\u4e2a\u65f6\u95f4\u6bb5\u53ef\u4ee5\u5305\u542b\u591a\u4e2a\u5206\u6bb5\uff0c\u4f8b\u5982\u8bfe\u95f4\u4f11\u606f"

    invoke-direct {v8, p0, v7, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 589
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 590
    invoke-virtual {v8, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const/4 v0, 0x1

    new-array v9, v0, [Ljava/lang/Runnable;

    .line 593
    new-instance v10, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;

    move-object v0, v10

    move-object v3, p0

    move-object v4, v7

    move-object v5, v8

    move-object v6, v9

    invoke-direct/range {v0 .. v6}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;-><init>(Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Sheet;[Ljava/lang/Runnable;)V

    const/4 v0, 0x0

    aput-object v10, v9, v0

    .line 632
    invoke-virtual {v10}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->run()V

    const-string v0, "\uff0b \u65b0\u5efa\u65f6\u95f4\u6bb5"

    .line 634
    invoke-static {p0, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 635
    new-instance v1, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;

    const/4 v2, 0x5

    invoke-direct {v1, p0, v8, v2}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 636
    invoke-virtual {v8, v0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 637
    invoke-virtual {v8}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private static splitTeachers(Ljava/lang/String;)Ljava/util/ArrayList;
    .registers 6

    .line 215
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    if-nez p0, :cond_8

    return-object v0

    :cond_8
    const-string v1, "[,\uff0c\u3001;\uff1b/]"

    .line 217
    invoke-virtual {p0, v1}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    array-length v1, p0

    const/4 v2, 0x0

    :goto_10
    if-ge v2, v1, :cond_28

    aget-object v3, p0, v2

    .line 218
    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-nez v4, :cond_25

    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_25
    add-int/lit8 v2, v2, 0x1

    goto :goto_10

    :cond_28
    return-object v0
.end method

.method public static time(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/time/LocalTime;Lcom/etherealnymph/courseflow/Pickers$OnTime;)V
    .registers 19

    move-object v6, p0

    move-object/from16 v7, p1

    .line 43
    new-instance v8, Lcom/etherealnymph/courseflow/Sheet;

    const-string v0, "\u9009\u62e9\u65f6\u95f4"

    const/4 v1, 0x0

    invoke-direct {v8, p0, v7, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 44
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v9

    const/16 v10, 0x11

    .line 45
    invoke-virtual {v9, v10}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 46
    new-instance v11, Lcom/etherealnymph/courseflow/WheelPicker;

    const/4 v12, 0x0

    const/16 v4, 0x17

    invoke-virtual/range {p2 .. p2}, Ljava/time/LocalTime;->getHour()I

    move-result v5

    const/4 v3, 0x0

    move-object v0, v11

    move-object v1, p0

    move-object/from16 v2, p1

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/WheelPicker;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;III)V

    .line 47
    new-instance v13, Lcom/etherealnymph/courseflow/WheelPicker;

    const/16 v4, 0x3b

    invoke-virtual/range {p2 .. p2}, Ljava/time/LocalTime;->getMinute()I

    move-result v5

    move-object v0, v13

    move v3, v12

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/WheelPicker;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;III)V

    .line 48
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, 0x0

    const/4 v2, -0x2

    const/high16 v3, 0x3f800000    # 1.0f

    invoke-direct {v0, v1, v2, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v9, v11, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v0, ":"

    const/high16 v4, 0x41d00000    # 26.0f

    .line 49
    iget v5, v7, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v12, 0x1

    invoke-static {p0, v0, v4, v5, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v4, 0x40800000    # 4.0f

    .line 50
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v0, v14, v1, v4, v1}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 51
    invoke-virtual {v9, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 52
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v0, v1, v2, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v9, v13, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 53
    invoke-virtual {v8, v9}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 55
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 56
    invoke-virtual {v0, v10}, Landroid/widget/LinearLayout;->setGravity(I)V

    const-string v4, "\u65f6"

    const/high16 v9, 0x41300000    # 11.0f

    .line 57
    invoke-static {p0, v4, v9, v5, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    .line 58
    invoke-virtual {v4, v10}, Landroid/widget/TextView;->setGravity(I)V

    const-string v14, "\u5206"

    .line 59
    invoke-static {p0, v14, v9, v5, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    .line 60
    invoke-virtual {v5, v10}, Landroid/widget/TextView;->setGravity(I)V

    .line 61
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v9, v1, v2, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v0, v4, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 74
    new-instance v4, Landroid/view/View;

    invoke-direct {v4, p0}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 75
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/16 v10, 0x1c

    int-to-float v10, v10

    invoke-static {p0, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-direct {v9, v10, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v4, v9}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 62
    invoke-virtual {v0, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 0
    invoke-static {v1, v2, v3, v0, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    .line 64
    invoke-virtual {v8, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u786e\u5b9a"

    .line 66
    invoke-static {p0, v0, v7}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v6

    .line 67
    new-instance v7, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;

    const/4 v5, 0x0

    move-object v0, v7

    move-object/from16 v1, p3

    move-object v2, v11

    move-object v3, v13

    move-object v4, v8

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v6, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 71
    invoke-virtual {v8, v6}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 72
    invoke-virtual {v8}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static timetable(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;
    .registers 32

    .line 18
    new-instance v0, Lorg/json/JSONObject;

    move-object/from16 v1, p0

    invoke-direct {v0, v1}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string v1, "timetable"

    .line 19
    invoke-virtual {v0, v1}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    if-nez v1, :cond_15

    const-string v1, "schedule"

    .line 20
    invoke-virtual {v0, v1}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    :cond_15
    if-eqz v1, :cond_461

    .line 23
    new-instance v2, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v3, 0x2

    invoke-direct {v2, v3}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    const-string v3, "name"

    const-string v4, "2026\u20132027 \u7b2c\u4e00\u5b66\u671f"

    .line 24
    invoke-virtual {v0, v3, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    const-string v3, "termStartDate"

    const-string v4, "2026-08-31"

    .line 25
    invoke-virtual {v0, v3, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 26
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v3

    const/16 v4, 0x8

    if-nez v3, :cond_40

    const/16 v3, 0x7ea

    const/16 v5, 0x1f

    .line 27
    invoke-static {v3, v4, v5}, Ljava/time/LocalDate;->of(III)Ljava/time/LocalDate;

    move-result-object v3

    goto :goto_44

    :cond_40
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v3

    :goto_44
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    const/16 v3, 0x1e

    const/16 v5, 0x9

    const/16 v6, 0xf

    .line 292
    filled-new-array {v4, v3, v5, v6}, [I

    move-result-object v7

    const/16 v4, 0x14

    const/16 v8, 0xa

    const/4 v9, 0x5

    filled-new-array {v5, v4, v8, v9}, [I

    move-result-object v5

    const/16 v10, 0xb

    filled-new-array {v8, v4, v10, v9}, [I

    move-result-object v11

    const/16 v12, 0x37

    filled-new-array {v10, v4, v10, v12}, [I

    move-result-object v10

    const/16 v13, 0xe

    filled-new-array {v13, v3, v6, v6}, [I

    move-result-object v13

    const/16 v14, 0x10

    filled-new-array {v6, v4, v14, v9}, [I

    move-result-object v15

    const/16 v3, 0x11

    filled-new-array {v14, v4, v3, v9}, [I

    move-result-object v14

    filled-new-array {v3, v8, v3, v12}, [I

    move-result-object v3

    const/16 v8, 0x13

    const/16 v12, 0x1e

    filled-new-array {v8, v12, v4, v6}, [I

    move-result-object v6

    const/16 v8, 0x15

    filled-new-array {v4, v4, v8, v9}, [I

    move-result-object v4

    const/16 v9, 0xa

    const/16 v12, 0x37

    filled-new-array {v8, v9, v8, v12}, [I

    move-result-object v17

    const/16 v12, 0xb

    move-object v8, v5

    move-object v9, v11

    move-object v11, v13

    move v5, v12

    move-object v12, v15

    move-object v13, v14

    move-object v14, v3

    move-object v15, v6

    move-object/from16 v16, v4

    filled-new-array/range {v7 .. v17}, [[I

    move-result-object v3

    new-array v4, v5, [Lcom/etherealnymph/courseflow/Store$TimeSlot;

    const/4 v6, 0x0

    move v7, v6

    :goto_a9
    const/4 v8, 0x3

    const/4 v9, 0x1

    if-ge v7, v5, :cond_fa

    .line 299
    new-instance v10, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    invoke-direct {v10}, Lcom/etherealnymph/courseflow/Store$TimeSlot;-><init>()V

    const-string v11, "slot"

    .line 300
    invoke-static {v11}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    iput-object v11, v10, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    add-int/lit8 v11, v7, 0x1

    .line 301
    new-instance v12, Ljava/lang/StringBuilder;

    const-string v13, "\u7b2c "

    invoke-direct {v12, v13}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v12, v11}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v13, " \u8282"

    invoke-virtual {v12, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v12

    iput-object v12, v10, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    .line 302
    iget-object v12, v10, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    new-instance v13, Lcom/etherealnymph/courseflow/Store$Segment;

    aget-object v14, v3, v7

    aget v15, v14, v6

    mul-int/lit8 v15, v15, 0x3c

    aget v9, v14, v9

    add-int/2addr v15, v9

    invoke-static {v15}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object v9

    aget-object v14, v3, v7

    const/4 v15, 0x2

    aget v15, v14, v15

    mul-int/lit8 v15, v15, 0x3c

    aget v8, v14, v8

    add-int/2addr v15, v8

    .line 303
    invoke-static {v15}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object v8

    invoke-direct {v13, v9, v8}, Lcom/etherealnymph/courseflow/Store$Segment;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    .line 302
    invoke-virtual {v12, v13}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 304
    aput-object v10, v4, v7

    move v7, v11

    goto :goto_a9

    :cond_fa
    move v7, v6

    :goto_fb
    if-ge v7, v5, :cond_107

    .line 30
    aget-object v8, v4, v7

    iget-object v10, v2, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v10, v8}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v7, v7, 0x1

    goto :goto_fb

    .line 32
    :cond_107
    new-instance v5, Ljava/util/LinkedHashMap;

    invoke-direct {v5}, Ljava/util/LinkedHashMap;-><init>()V

    .line 34
    :goto_10c
    sget-object v7, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    const-string v8, "all"

    const-string v10, "course"

    const-string v11, "|"

    const-string v12, "1-20"

    const-string v13, "\u5468\u6b21"

    const-string v14, "\u8282\u6b21"

    const-string v15, "\u5730\u70b9"

    const-string v3, "\u6559\u5e08"

    move/from16 v16, v6

    const-string v6, "\u8bfe\u7a0b"

    move-object/from16 v17, v8

    const-string v8, "\u8bfe\u7a0b\u4ee3\u7801"

    move-object/from16 v18, v12

    const-string v12, ""

    move-object/from16 v19, v0

    const/4 v0, 0x7

    if-gt v9, v0, :cond_29c

    const-string v20, ""

    const-string v21, "\u661f\u671f\u4e00"

    const-string v22, "\u661f\u671f\u4e8c"

    const-string v23, "\u661f\u671f\u4e09"

    const-string v24, "\u661f\u671f\u56db"

    const-string v25, "\u661f\u671f\u4e94"

    const-string v26, "\u661f\u671f\u516d"

    const-string v27, "\u661f\u671f\u65e5"

    .line 236
    filled-new-array/range {v20 .. v27}, [Ljava/lang/String;

    move-result-object v0

    .line 237
    aget-object v0, v0, v9

    .line 35
    invoke-virtual {v1, v0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v0

    if-nez v0, :cond_151

    move-object/from16 v20, v1

    :goto_14d
    move/from16 v6, v16

    goto/16 :goto_294

    :cond_151
    const/16 v20, 0x0

    move-object/from16 v21, v2

    move/from16 v30, v20

    move-object/from16 v20, v1

    move/from16 v1, v30

    .line 37
    :goto_15b
    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v2

    if-ge v1, v2, :cond_290

    .line 38
    invoke-virtual {v0, v1}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v2

    if-nez v2, :cond_16a

    move-object/from16 v23, v0

    goto :goto_17a

    .line 40
    :cond_16a
    invoke-virtual {v2, v6, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v22

    move-object/from16 v23, v0

    invoke-virtual/range {v22 .. v22}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    .line 41
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v22

    if-eqz v22, :cond_187

    :goto_17a
    move-object/from16 v26, v3

    move-object/from16 v24, v8

    move-object/from16 v29, v11

    move-object/from16 v27, v13

    move-object/from16 v28, v14

    move-object/from16 v25, v15

    goto :goto_1b5

    .line 42
    :cond_187
    invoke-virtual {v2, v8, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v22

    move-object/from16 v24, v8

    invoke-virtual/range {v22 .. v22}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v8

    .line 43
    invoke-virtual {v2, v15, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v22

    move-object/from16 v25, v15

    invoke-virtual/range {v22 .. v22}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v15

    .line 44
    invoke-virtual {v2, v3, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v22

    move-object/from16 v26, v3

    invoke-static/range {v22 .. v22}, Lcom/etherealnymph/courseflow/Pickers;->splitTeachers(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object v3

    .line 45
    invoke-virtual {v2, v14, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v22

    invoke-static/range {v22 .. v22}, Lcom/etherealnymph/courseflow/Pickers;->parsePeriods(Ljava/lang/String;)[I

    move-result-object v22

    if-nez v22, :cond_1b9

    :catch_1af
    move-object/from16 v29, v11

    move-object/from16 v27, v13

    move-object/from16 v28, v14

    :goto_1b5
    move-object/from16 v2, v21

    goto/16 :goto_27c

    .line 47
    :cond_1b9
    invoke-virtual {v2, v13, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    .line 48
    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v27

    if-eqz v27, :cond_1c9

    move-object/from16 v2, v18

    .line 51
    :cond_1c9
    :try_start_1c9
    invoke-static {v2}, Lcom/etherealnymph/courseflow/WeekSpec;->parse(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object v2
    :try_end_1cd
    .catch Ljava/lang/Exception; {:try_start_1c9 .. :try_end_1cd} :catch_1af

    move-object/from16 v27, v13

    .line 0
    invoke-static {v0, v11, v8}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v13

    .line 56
    invoke-virtual {v5, v13}, Ljava/util/LinkedHashMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v28

    move-object/from16 v29, v11

    move-object/from16 v11, v28

    check-cast v11, Lcom/etherealnymph/courseflow/Store$Course;

    if-nez v11, :cond_207

    .line 58
    new-instance v11, Lcom/etherealnymph/courseflow/Store$Course;

    invoke-direct {v11}, Lcom/etherealnymph/courseflow/Store$Course;-><init>()V

    move-object/from16 v28, v14

    .line 59
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v14

    iput-object v14, v11, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 60
    iput-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    .line 61
    iput-object v8, v11, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    .line 62
    iput-object v15, v11, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    .line 63
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0, v3}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    add-int/lit8 v0, v16, 0x1

    .line 64
    rem-int/lit8 v16, v16, 0x8

    aget v8, v7, v16

    iput v8, v11, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 65
    invoke-interface {v5, v13, v11}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    move/from16 v16, v0

    goto :goto_220

    :cond_207
    move-object/from16 v28, v14

    .line 67
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_213

    iput-object v15, v11, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    .line 68
    :cond_213
    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_220

    iget-object v0, v11, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v0, v3}, Ljava/util/ArrayList;->addAll(Ljava/util/Collection;)Z

    .line 70
    :cond_220
    :goto_220
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Session;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Session;-><init>()V

    .line 71
    iput v9, v0, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    const/4 v8, 0x0

    .line 72
    aget v8, v22, v8

    aget-object v13, v4, v8

    iget-object v13, v13, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iput-object v13, v0, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    const/4 v13, 0x1

    .line 73
    aget v13, v22, v13

    if-ne v13, v8, :cond_237

    move-object v8, v12

    goto :goto_23b

    :cond_237
    aget-object v8, v4, v13

    iget-object v8, v8, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    :goto_23b
    iput-object v8, v0, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 74
    iput-object v2, v0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    const/4 v8, 0x0

    .line 75
    invoke-virtual {v2, v8}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v8

    check-cast v8, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v8, v8, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iput v8, v0, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 76
    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v8

    const/4 v13, 0x1

    sub-int/2addr v8, v13

    invoke-virtual {v2, v8}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v8

    check-cast v8, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v8, v8, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iput v8, v0, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 77
    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v8

    if-ne v8, v13, :cond_26a

    const/4 v8, 0x0

    invoke-virtual {v2, v8}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    goto :goto_26c

    :cond_26a
    move-object/from16 v2, v17

    :goto_26c
    iput-object v2, v0, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 78
    iput-object v15, v0, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 79
    new-instance v2, Ljava/util/ArrayList;

    invoke-direct {v2, v3}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v2, v0, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    move-object/from16 v2, v21

    .line 80
    invoke-static {v2, v11, v0}, Lcom/etherealnymph/courseflow/Pickers;->mergeOrAdd(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)V

    :goto_27c
    add-int/lit8 v1, v1, 0x1

    move-object/from16 v21, v2

    move-object/from16 v0, v23

    move-object/from16 v8, v24

    move-object/from16 v15, v25

    move-object/from16 v3, v26

    move-object/from16 v13, v27

    move-object/from16 v14, v28

    move-object/from16 v11, v29

    goto/16 :goto_15b

    :cond_290
    move-object/from16 v2, v21

    goto/16 :goto_14d

    :goto_294
    add-int/lit8 v9, v9, 0x1

    move-object/from16 v0, v19

    move-object/from16 v1, v20

    goto/16 :goto_10c

    :cond_29c
    move-object/from16 v26, v3

    move-object/from16 v24, v8

    move-object/from16 v29, v11

    move-object/from16 v27, v13

    move-object/from16 v28, v14

    move-object/from16 v25, v15

    const-string v0, "extra_courses"

    move-object/from16 v1, v19

    .line 84
    invoke-virtual {v1, v0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v0

    if-eqz v0, :cond_443

    const/4 v1, 0x0

    .line 86
    :goto_2b3
    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v3

    if-ge v1, v3, :cond_443

    .line 87
    invoke-virtual {v0, v1}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v3

    if-nez v3, :cond_2c0

    goto :goto_2ce

    .line 89
    :cond_2c0
    invoke-virtual {v3, v6, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v8

    .line 90
    invoke-virtual {v8}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-eqz v9, :cond_2da

    :goto_2ce
    move-object/from16 v19, v0

    move-object/from16 v21, v6

    move-object/from16 v13, v25

    move-object/from16 v9, v26

    :goto_2d6
    move-object/from16 v15, v28

    goto/16 :goto_368

    :cond_2da
    move-object/from16 v9, v26

    .line 91
    invoke-virtual {v3, v9, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    invoke-static {v11}, Lcom/etherealnymph/courseflow/Pickers;->splitTeachers(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object v11

    .line 92
    invoke-virtual {v11}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v13

    if-eqz v13, :cond_2f1

    move-object/from16 v19, v0

    move-object/from16 v21, v6

    move-object/from16 v13, v25

    goto :goto_2d6

    :cond_2f1
    move-object/from16 v13, v25

    .line 93
    invoke-virtual {v3, v13, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v14

    invoke-virtual {v14}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v14

    const-string v15, "\u661f\u671f"

    .line 94
    invoke-virtual {v3, v15, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v15

    move-object/from16 v19, v0

    if-nez v15, :cond_306

    goto :goto_355

    :cond_306
    const-string v0, "\u4e00"

    .line 225
    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_312

    const/4 v0, 0x1

    :goto_30f
    move-object/from16 v15, v28

    goto :goto_359

    :cond_312
    const-string v0, "\u4e8c"

    .line 226
    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_31c

    const/4 v0, 0x2

    goto :goto_30f

    :cond_31c
    const-string v0, "\u4e09"

    .line 227
    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_326

    const/4 v0, 0x3

    goto :goto_30f

    :cond_326
    const-string v0, "\u56db"

    .line 228
    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_330

    const/4 v0, 0x4

    goto :goto_30f

    :cond_330
    const-string v0, "\u4e94"

    .line 229
    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_33a

    const/4 v0, 0x5

    goto :goto_30f

    :cond_33a
    const-string v0, "\u516d"

    .line 230
    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_344

    const/4 v0, 0x6

    goto :goto_30f

    :cond_344
    const-string v0, "\u65e5"

    .line 231
    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_357

    const-string v0, "\u5929"

    invoke-virtual {v15, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_355

    goto :goto_357

    :cond_355
    :goto_355
    const/4 v0, 0x0

    goto :goto_30f

    :cond_357
    :goto_357
    const/4 v0, 0x7

    goto :goto_30f

    .line 95
    :goto_359
    invoke-virtual {v3, v15, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v20

    invoke-static/range {v20 .. v20}, Lcom/etherealnymph/courseflow/Pickers;->parsePeriods(Ljava/lang/String;)[I

    move-result-object v20

    move-object/from16 v21, v6

    const/4 v6, 0x1

    if-lt v0, v6, :cond_368

    if-nez v20, :cond_374

    :cond_368
    :goto_368
    move/from16 v23, v1

    move-object/from16 v26, v9

    move-object/from16 v25, v13

    move-object/from16 v28, v15

    move-object/from16 v22, v18

    goto/16 :goto_435

    :cond_374
    move-object/from16 v26, v9

    move-object/from16 v6, v18

    move-object/from16 v9, v27

    .line 97
    invoke-virtual {v3, v9, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v18

    move-object/from16 v22, v6

    .line 100
    :try_start_380
    invoke-static/range {v18 .. v18}, Lcom/etherealnymph/courseflow/WeekSpec;->parse(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object v6
    :try_end_384
    .catch Ljava/lang/Exception; {:try_start_380 .. :try_end_384} :catch_42d

    move-object/from16 v27, v9

    move-object/from16 v25, v13

    move-object/from16 v9, v24

    .line 104
    invoke-virtual {v3, v9, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v13

    move-object/from16 v28, v15

    move-object/from16 v15, v29

    .line 0
    invoke-static {v8, v15, v13}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v13

    .line 105
    invoke-virtual {v5, v13}, Ljava/util/LinkedHashMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v18

    check-cast v18, Lcom/etherealnymph/courseflow/Store$Course;

    if-nez v18, :cond_3cc

    move-object/from16 v29, v15

    .line 107
    new-instance v15, Lcom/etherealnymph/courseflow/Store$Course;

    invoke-direct {v15}, Lcom/etherealnymph/courseflow/Store$Course;-><init>()V

    move/from16 v23, v1

    .line 108
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v15, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 109
    iput-object v8, v15, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    .line 110
    invoke-virtual {v3, v9, v12}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v15, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    .line 111
    iput-object v14, v15, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    .line 112
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1, v11}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v1, v15, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    add-int/lit8 v1, v16, 0x1

    .line 113
    rem-int/lit8 v16, v16, 0x8

    aget v3, v7, v16

    iput v3, v15, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 114
    invoke-interface {v5, v13, v15}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    move/from16 v16, v1

    goto :goto_3d2

    :cond_3cc
    move/from16 v23, v1

    move-object/from16 v29, v15

    move-object/from16 v15, v18

    .line 116
    :goto_3d2
    new-instance v1, Lcom/etherealnymph/courseflow/Store$Session;

    invoke-direct {v1}, Lcom/etherealnymph/courseflow/Store$Session;-><init>()V

    .line 117
    iput v0, v1, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    const/4 v0, 0x0

    .line 118
    aget v0, v20, v0

    aget-object v3, v4, v0

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iput-object v3, v1, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    const/4 v3, 0x1

    .line 119
    aget v3, v20, v3

    if-ne v3, v0, :cond_3e9

    move-object v0, v12

    goto :goto_3ed

    :cond_3e9
    aget-object v0, v4, v3

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    :goto_3ed
    iput-object v0, v1, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 120
    iput-object v6, v1, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    const/4 v0, 0x0

    .line 121
    invoke-virtual {v6, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iput v0, v1, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 122
    invoke-virtual {v6}, Ljava/util/ArrayList;->size()I

    move-result v0

    const/4 v3, 0x1

    sub-int/2addr v0, v3

    invoke-virtual {v6, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iput v0, v1, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 123
    invoke-virtual {v6}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ne v0, v3, :cond_41c

    const/4 v0, 0x0

    invoke-virtual {v6, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    goto :goto_41e

    :cond_41c
    move-object/from16 v0, v17

    :goto_41e
    iput-object v0, v1, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 124
    iput-object v14, v1, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 125
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0, v11}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v0, v1, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    .line 126
    invoke-static {v2, v15, v1}, Lcom/etherealnymph/courseflow/Pickers;->mergeOrAdd(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)V

    goto :goto_437

    :catch_42d
    move/from16 v23, v1

    move-object/from16 v27, v9

    move-object/from16 v25, v13

    move-object/from16 v28, v15

    :goto_435
    move-object/from16 v9, v24

    :goto_437
    add-int/lit8 v1, v23, 0x1

    move-object/from16 v24, v9

    move-object/from16 v0, v19

    move-object/from16 v6, v21

    move-object/from16 v18, v22

    goto/16 :goto_2b3

    .line 130
    :cond_443
    iget-object v0, v2, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v0, Ljava/util/ArrayList;

    invoke-virtual {v5}, Ljava/util/LinkedHashMap;->values()Ljava/util/Collection;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->addAll(Ljava/util/Collection;)Z

    .line 131
    iget-object v0, v2, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v0, Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_459

    return-object v2

    :cond_459
    new-instance v0, Ljava/lang/IllegalArgumentException;

    const-string v1, "\u6ca1\u6709\u89e3\u6790\u5230\u4efb\u4f55\u8bfe\u7a0b"

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 21
    :cond_461
    new-instance v0, Ljava/lang/IllegalArgumentException;

    const-string v1, "\u6587\u4ef6\u91cc\u7f3a\u5c11 timetable \u5bf9\u8c61"

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0
.end method

.method public static todos(Ljava/lang/String;)Ljava/util/ArrayList;
    .registers 12

    .line 136
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string p0, "todo_list"

    .line 137
    invoke-virtual {v0, p0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object p0

    if-nez p0, :cond_13

    const-string p0, "todos"

    .line 138
    invoke-virtual {v0, p0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object p0

    :cond_13
    if-eqz p0, :cond_149

    .line 140
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    const/4 v1, 0x0

    .line 141
    :goto_1b
    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v2

    if-ge v1, v2, :cond_13a

    .line 142
    invoke-virtual {p0, v1}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v2

    if-nez v2, :cond_29

    goto/16 :goto_136

    :cond_29
    const-string v3, "title"

    const-string v4, ""

    .line 144
    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    const-string v5, "category"

    .line 145
    invoke-virtual {v2, v5, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v5

    .line 146
    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-eqz v6, :cond_4d

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-eqz v6, :cond_4d

    goto/16 :goto_136

    .line 147
    :cond_4d
    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-eqz v6, :cond_54

    move-object v3, v5

    .line 149
    :cond_54
    new-instance v5, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {v5}, Lcom/etherealnymph/courseflow/Store$Todo;-><init>()V

    const-string v6, "todo"

    .line 150
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    iput-object v6, v5, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    .line 151
    iput-object v3, v5, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 152
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v6

    iput-wide v6, v5, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    .line 153
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v6, "details"

    .line 154
    invoke-virtual {v2, v6, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    const-string v7, "content"

    .line 155
    invoke-virtual {v2, v7, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    const-string v8, "items"

    .line 156
    invoke-virtual {v2, v8, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    .line 157
    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-nez v9, :cond_89

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 158
    :cond_89
    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    const-string v9, "\n\n"

    if-nez v6, :cond_9d

    .line 159
    invoke-virtual {v3}, Ljava/lang/StringBuilder;->length()I

    move-result v6

    if-lez v6, :cond_9a

    invoke-virtual {v3, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 160
    :cond_9a
    invoke-virtual {v3, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 162
    :cond_9d
    invoke-virtual {v8}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-nez v6, :cond_af

    .line 163
    invoke-virtual {v3}, Ljava/lang/StringBuilder;->length()I

    move-result v6

    if-lez v6, :cond_ac

    invoke-virtual {v3, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 164
    :cond_ac
    invoke-virtual {v3, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :cond_af
    const-string v6, "original_schedule"

    .line 166
    invoke-virtual {v2, v6, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    const-string v7, "adjusted_schedule"

    .line 167
    invoke-virtual {v2, v7, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    .line 168
    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v8

    if-nez v8, :cond_c9

    const-string v8, "\n\n\u539f\u5b89\u6392\uff1a"

    invoke-virtual {v3, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 169
    :cond_c9
    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-nez v6, :cond_d7

    const-string v6, "\n\u8c03\u6574\uff1a"

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 170
    :cond_d7
    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    iput-object v3, v5, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    const-string v3, "timestamp"

    .line 172
    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    const-string v6, "deadline"

    .line 173
    invoke-virtual {v2, v6, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v6

    .line 174
    invoke-static {v3}, Lcom/etherealnymph/courseflow/TimeTextParser;->parse(Ljava/lang/String;)J

    move-result-wide v7

    const-wide/16 v9, 0x0

    cmp-long v3, v7, v9

    if-nez v3, :cond_103

    .line 175
    invoke-static {v6}, Lcom/etherealnymph/courseflow/TimeTextParser;->parse(Ljava/lang/String;)J

    move-result-wide v7

    :cond_103
    cmp-long v3, v7, v9

    if-nez v3, :cond_123

    .line 176
    iget-object v3, v5, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    iget-object v6, v5, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v7, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v3, " "

    invoke-virtual {v7, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Lcom/etherealnymph/courseflow/TimeTextParser;->parse(Ljava/lang/String;)J

    move-result-wide v7

    .line 177
    :cond_123
    iput-wide v7, v5, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-string v3, "status"

    .line 178
    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v3, "\u5df2\u8fc7\u671f"

    invoke-virtual {v3, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    iput v2, v5, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    .line 179
    invoke-virtual {v0, v5}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_136
    add-int/lit8 v1, v1, 0x1

    goto/16 :goto_1b

    .line 181
    :cond_13a
    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result p0

    if-nez p0, :cond_141

    return-object v0

    :cond_141
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "todo_list \u4e3a\u7a7a"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 139
    :cond_149
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "\u6587\u4ef6\u91cc\u7f3a\u5c11 todo_list \u6570\u7ec4"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method public static typeLabel(Lcom/etherealnymph/courseflow/Store$Attachment;)Ljava/lang/String;
    .registers 4

    const-string v0, ""

    if-nez p0, :cond_5

    return-object v0

    :cond_5
    const-string v1, "image"

    .line 117
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_12

    const-string p0, "\u56fe\u7247"

    return-object p0

    :cond_12
    const-string v1, "audio"

    .line 118
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_1f

    const-string p0, "\u5f55\u97f3"

    return-object p0

    .line 119
    :cond_1f
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    if-nez p0, :cond_24

    goto :goto_2a

    :cond_24
    sget-object v0, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {p0, v0}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v0

    :goto_2a
    const-string p0, "video/"

    .line 120
    invoke-virtual {v0, p0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_35

    const-string p0, "\u89c6\u9891"

    return-object p0

    :cond_35
    const-string p0, "audio/"

    .line 121
    invoke-virtual {v0, p0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_40

    const-string p0, "\u97f3\u9891"

    return-object p0

    :cond_40
    const-string p0, "\u6587\u4ef6"

    return-object p0
.end method
