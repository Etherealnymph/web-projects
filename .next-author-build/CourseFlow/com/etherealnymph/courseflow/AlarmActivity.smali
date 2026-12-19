.class public Lcom/etherealnymph/courseflow/AlarmActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# instance fields
.field private alarmId:Ljava/lang/String;


# direct methods
.method public static synthetic $r8$lambda$vbv6f1kAFEH-zTMutYp7K3rXmu0(Lcom/etherealnymph/courseflow/AlarmActivity;)V
    .registers 1

    .line 76
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/AlarmActivity;->dismissAlarm()V

    return-void
.end method

.method public constructor <init>()V
    .registers 2

    .line 15
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    const-string v0, ""

    .line 16
    iput-object v0, p0, Lcom/etherealnymph/courseflow/AlarmActivity;->alarmId:Ljava/lang/String;

    return-void
.end method

.method private dismissAlarm()V
    .registers 3

    .line 91
    sget v0, Lcom/etherealnymph/courseflow/AlarmRingService;->$r8$clinit:I

    .line 71
    :try_start_2
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/courseflow/AlarmRingService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    invoke-virtual {p0, v0}, Landroid/content/Context;->stopService(Landroid/content/Intent;)Z
    :try_end_c
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_c} :catch_c

    .line 92
    :catch_c
    const-class v0, Landroid/app/NotificationManager;

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/NotificationManager;

    if-eqz v0, :cond_27

    .line 93
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmActivity;->alarmId:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_27

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmActivity;->alarmId:Ljava/lang/String;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result v1

    invoke-virtual {v0, v1}, Landroid/app/NotificationManager;->cancel(I)V

    .line 94
    :cond_27
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    return-void
.end method


# virtual methods
.method protected final attachBaseContext(Landroid/content/Context;)V
    .registers 2

    .line 20
    invoke-super {p0, p1}, Landroid/app/Activity;->attachBaseContext(Landroid/content/Context;)V

    .line 21
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->apply(Landroid/app/Activity;)V

    return-void
.end method

.method public final onBackPressed()V
    .registers 1

    .line 99
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/AlarmActivity;->dismissAlarm()V

    return-void
.end method

.method protected final onCreate(Landroid/os/Bundle;)V
    .registers 11

    .line 26
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    const/4 p1, 0x1

    .line 28
    invoke-virtual {p0, p1}, Landroid/app/Activity;->setShowWhenLocked(Z)V

    .line 29
    invoke-virtual {p0, p1}, Landroid/app/Activity;->setTurnScreenOn(Z)V

    .line 31
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const v1, 0x680080

    invoke-virtual {v0, v1}, Landroid/view/Window;->addFlags(I)V

    .line 35
    invoke-virtual {p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    if-nez v0, :cond_1d

    const-string v0, ""

    goto :goto_27

    :cond_1d
    invoke-virtual {p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    const-string v1, "alarm_id"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    :goto_27
    iput-object v0, p0, Lcom/etherealnymph/courseflow/AlarmActivity;->alarmId:Ljava/lang/String;

    .line 36
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    .line 38
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_35
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_4c

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 39
    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    iget-object v4, p0, Lcom/etherealnymph/courseflow/AlarmActivity;->alarmId:Ljava/lang/String;

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_35

    goto :goto_4d

    :cond_4c
    const/4 v2, 0x0

    .line 44
    :goto_4d
    new-instance v1, Lcom/etherealnymph/courseflow/Palette;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    const-string v3, "dark"

    .line 83
    invoke-virtual {v3, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    const/4 v4, 0x0

    if-eqz v3, :cond_5d

    goto :goto_76

    :cond_5d
    const-string v3, "light"

    .line 84
    invoke-virtual {v3, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_66

    goto :goto_78

    .line 85
    :cond_66
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v0

    iget v0, v0, Landroid/content/res/Configuration;->uiMode:I

    and-int/lit8 v0, v0, 0x30

    const/16 v3, 0x20

    if-ne v0, v3, :cond_78

    :goto_76
    move v0, p1

    goto :goto_79

    :cond_78
    :goto_78
    move v0, v4

    :goto_79
    if-ne v0, p1, :cond_7d

    move v0, p1

    goto :goto_7e

    :cond_7d
    move v0, v4

    .line 44
    :goto_7e
    invoke-direct {v1, v0}, Lcom/etherealnymph/courseflow/Palette;-><init>(Z)V

    .line 46
    new-instance v0, Landroid/widget/LinearLayout;

    invoke-direct {v0, p0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    .line 47
    invoke-virtual {v0, p1}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v3, 0x11

    .line 48
    invoke-virtual {v0, v3}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 49
    iget v5, v1, Lcom/etherealnymph/courseflow/Palette;->bg:I

    invoke-virtual {v0, v5}, Landroid/view/View;->setBackgroundColor(I)V

    const/high16 v5, 0x41e00000    # 28.0f

    .line 50
    invoke-static {p0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v7, 0x42200000    # 40.0f

    invoke-static {p0, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {p0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v0, v6, v8, v5, v7}, Landroid/view/View;->setPadding(IIII)V

    const-string v5, "\u95f9\u949f"

    .line 52
    invoke-static {p0, v5, v1}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v5

    .line 53
    invoke-virtual {v5, v3}, Landroid/widget/TextView;->setGravity(I)V

    .line 54
    invoke-virtual {v0, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    if-nez v2, :cond_bb

    const-string v5, "--:--"

    goto :goto_d3

    .line 57
    :cond_bb
    sget-object v5, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    iget v6, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    invoke-static {v6}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v6

    iget v7, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    invoke-static {v7}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v7

    filled-new-array {v6, v7}, [Ljava/lang/Object;

    move-result-object v6

    const-string v7, "%02d:%02d"

    invoke-static {v5, v7, v6}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v5

    :goto_d3
    const/high16 v6, 0x42800000    # 64.0f

    iget v7, v1, Lcom/etherealnymph/courseflow/Palette;->ink:I

    .line 56
    invoke-static {p0, v5, v6, v7, p1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    .line 59
    invoke-virtual {v5, v3}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v6, 0x41400000    # 12.0f

    .line 60
    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    const/high16 v8, 0x41000000    # 8.0f

    invoke-static {p0, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v5, v4, v7, v4, v8}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 61
    invoke-virtual {v0, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    if-eqz v2, :cond_fe

    .line 64
    iget-object v5, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_fb

    goto :goto_fe

    :cond_fb
    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    goto :goto_100

    :cond_fe
    :goto_fe
    const-string v2, "\u95f9\u949f\u54cd\u4e86"

    :goto_100
    const/high16 v5, 0x41b00000    # 22.0f

    iget v7, v1, Lcom/etherealnymph/courseflow/Palette;->primary:I

    .line 63
    invoke-static {p0, v2, v5, v7, p1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    .line 66
    invoke-virtual {p1, v3}, Landroid/widget/TextView;->setGravity(I)V

    .line 67
    invoke-virtual {v0, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string p1, "\u5173\u95ed\u95f9\u949f\u4f1a\u540c\u65f6\u505c\u6b62\u94c3\u58f0\u548c\u9707\u52a8"

    .line 69
    iget v2, v1, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {p0, p1, v6, v2, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    .line 70
    invoke-virtual {p1, v3}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v2, 0x41200000    # 10.0f

    .line 71
    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v3, 0x42100000    # 36.0f

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {p1, v4, v2, v4, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 72
    invoke-virtual {v0, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string p1, "\u5173\u95ed\u95f9\u949f"

    .line 74
    invoke-static {p0, p1, v1}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p1

    const/4 v1, 0x2

    const/high16 v2, 0x41900000    # 18.0f

    .line 75
    invoke-virtual {p1, v1, v2}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 76
    new-instance v1, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;

    invoke-direct {v1, v4, p0}, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;-><init>(ILjava/lang/Object;)V

    invoke-virtual {p1, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 77
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v2, 0x42680000    # 58.0f

    .line 78
    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v3, -0x1

    invoke-direct {v1, v3, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 77
    invoke-virtual {v0, p1, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 79
    invoke-virtual {p0, v0}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V

    return-void
.end method
