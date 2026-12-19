.class public abstract Lcom/etherealnymph/dim/Prefs;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field private static final SCALES:[F

.field private static final WIDTHS:[I


# direct methods
.method static synthetic constructor <clinit>()V
    .registers 4

    const/16 v0, 0x1e0

    const/16 v1, 0x2d0

    const/4 v2, 0x0

    const/16 v3, 0x168

    .line 21
    filled-new-array {v2, v3, v0, v1}, [I

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/dim/Prefs;->WIDTHS:[I

    const/4 v0, 0x4

    new-array v0, v0, [F

    .line 22
    fill-array-data v0, :array_16

    sput-object v0, Lcom/etherealnymph/dim/Prefs;->SCALES:[F

    return-void

    :array_16
    .array-data 4
        0x3f800000    # 1.0f
        0x3f666666    # 0.9f
        0x3f933333    # 1.15f
        0x3fa66666    # 1.3f
    .end array-data
.end method

.method static apply(Landroid/app/Activity;)V
    .registers 5

    .line 36
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    const-string v1, "theme"

    const/4 v2, 0x3

    invoke-static {v0, v1, v2}, Lcom/etherealnymph/dim/Prefs;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v0

    .line 37
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v1

    const/4 v2, 0x4

    const-string v3, "font"

    invoke-static {v1, v3, v2}, Lcom/etherealnymph/dim/Prefs;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v1

    if-nez v0, :cond_1b

    if-nez v1, :cond_1b

    return-void

    .line 39
    :cond_1b
    new-instance v2, Landroid/content/res/Configuration;

    invoke-direct {v2}, Landroid/content/res/Configuration;-><init>()V

    if-eqz v0, :cond_2c

    const/4 v3, 0x2

    if-ne v0, v3, :cond_28

    const/16 v0, 0x20

    goto :goto_2a

    :cond_28
    const/16 v0, 0x10

    .line 41
    :goto_2a
    iput v0, v2, Landroid/content/res/Configuration;->uiMode:I

    :cond_2c
    if-eqz v1, :cond_43

    .line 42
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    .line 43
    invoke-virtual {v0}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v0

    iget v0, v0, Landroid/content/res/Configuration;->fontScale:F

    sget-object v3, Lcom/etherealnymph/dim/Prefs;->SCALES:[F

    aget v1, v3, v1

    mul-float/2addr v0, v1

    iput v0, v2, Landroid/content/res/Configuration;->fontScale:F

    .line 44
    :cond_43
    invoke-virtual {p0, v2}, Landroid/view/ContextThemeWrapper;->applyOverrideConfiguration(Landroid/content/res/Configuration;)V

    return-void
.end method

.method public static ballX(Landroid/content/Context;)I
    .registers 3

    .line 52
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    const-string v0, "ball_x"

    const/high16 v1, -0x80000000

    invoke-interface {p0, v0, v1}, Landroid/content/SharedPreferences;->getInt(Ljava/lang/String;I)I

    move-result p0

    return p0
.end method

.method public static ballY(Landroid/content/Context;)I
    .registers 3

    .line 56
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    const-string v0, "ball_y"

    const/high16 v1, -0x80000000

    invoke-interface {p0, v0, v1}, Landroid/content/SharedPreferences;->getInt(Ljava/lang/String;I)I

    move-result p0

    return p0
.end method

.method public static click(Landroid/view/View;)V
    .registers 2

    if-nez p0, :cond_3

    return-void

    .line 18
    :cond_3
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object p0

    .line 19
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->haptics(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_e

    return-void

    :cond_e
    const-string v0, "vibrator"

    .line 22
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/os/Vibrator;

    if-eqz p0, :cond_27

    .line 23
    invoke-virtual {p0}, Landroid/os/Vibrator;->hasVibrator()Z

    move-result v0

    if-nez v0, :cond_1f

    goto :goto_27

    :cond_1f
    const/4 v0, 0x0

    .line 27
    :try_start_20
    invoke-static {v0}, Landroid/os/VibrationEffect;->createPredefined(I)Landroid/os/VibrationEffect;

    move-result-object v0

    invoke-virtual {p0, v0}, Landroid/os/Vibrator;->vibrate(Landroid/os/VibrationEffect;)V
    :try_end_27
    .catchall {:try_start_20 .. :try_end_27} :catchall_27

    :catchall_27
    :cond_27
    :goto_27
    return-void
.end method

.method public static dp(Landroid/content/Context;F)I
    .registers 2

    .line 11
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

.method private static dp(Landroid/content/Context;I)I
    .registers 2

    int-to-float p1, p1

    .line 53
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

.method public static effective(Landroid/content/Context;)I
    .registers 6

    .line 77
    invoke-static {}, Lcom/etherealnymph/dim/DimAccessibilityService;->peek()Lcom/etherealnymph/dim/DimAccessibilityService;

    move-result-object v0

    const/4 v1, 0x1

    if-eqz v0, :cond_9

    move v0, v1

    goto :goto_a

    :cond_9
    const/4 v0, 0x0

    :goto_a
    const/4 v2, 0x2

    if-eqz v0, :cond_1a

    const-string v3, "admin"

    .line 87
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->method(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_1a

    return v2

    .line 90
    :cond_1a
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->isAdminActive(Landroid/content/Context;)Z

    move-result p0

    if-eqz p0, :cond_22

    const/4 p0, 0x3

    return p0

    :cond_22
    if-eqz v0, :cond_25

    move v1, v2

    :cond_25
    return v1
.end method

.method static fit(Landroid/view/View;)V
    .registers 5

    .line 59
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 60
    sget-object v1, Lcom/etherealnymph/dim/Prefs;->WIDTHS:[I

    const-string v2, "width"

    const/4 v3, 0x4

    invoke-static {v0, v2, v3}, Lcom/etherealnymph/dim/Prefs;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v2

    aget v1, v1, v2

    if-nez v1, :cond_12

    return-void

    .line 62
    :cond_12
    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v2

    check-cast v2, Landroid/view/View;

    .line 63
    invoke-static {v0, v1}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v0

    .line 64
    new-instance v1, Lcom/etherealnymph/dim/DisplayOptions$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, v0}, Lcom/etherealnymph/dim/DisplayOptions$$ExternalSyntheticLambda0;-><init>(Landroid/view/View;I)V

    invoke-virtual {v2, v1}, Landroid/view/View;->addOnLayoutChangeListener(Landroid/view/View$OnLayoutChangeListener;)V

    return-void
.end method

.method public static floating(Landroid/content/Context;)Z
    .registers 3

    .line 32
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    const-string v0, "floating"

    const/4 v1, 0x0

    invoke-interface {p0, v0, v1}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z

    move-result p0

    return p0
.end method

.method public static haptics(Landroid/content/Context;)Z
    .registers 3

    .line 40
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    const-string v0, "haptics"

    const/4 v1, 0x1

    invoke-interface {p0, v0, v1}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z

    move-result p0

    return p0
.end method

.method public static hasBallPosition(Landroid/content/Context;)Z
    .registers 3

    .line 48
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    const-string v0, "ball_x"

    const/high16 v1, -0x80000000

    invoke-interface {p0, v0, v1}, Landroid/content/SharedPreferences;->getInt(Ljava/lang/String;I)I

    move-result p0

    if-eq p0, v1, :cond_10

    const/4 p0, 0x1

    goto :goto_11

    :cond_10
    const/4 p0, 0x0

    :goto_11
    return p0
.end method

.method public static isAccessibilityEnabled(Landroid/content/Context;)Z
    .registers 8

    .line 60
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const-string v1, "enabled_accessibility_services"

    .line 59
    invoke-static {v0, v1}, Landroid/provider/Settings$Secure;->getString(Landroid/content/ContentResolver;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 61
    invoke-static {v0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v1

    const/4 v2, 0x0

    if-eqz v1, :cond_12

    return v2

    .line 64
    :cond_12
    new-instance v1, Landroid/content/ComponentName;

    const-class v3, Lcom/etherealnymph/dim/DimAccessibilityService;

    invoke-direct {v1, p0, v3}, Landroid/content/ComponentName;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 65
    invoke-virtual {v1}, Landroid/content/ComponentName;->flattenToString()Ljava/lang/String;

    move-result-object p0

    .line 66
    invoke-virtual {v1}, Landroid/content/ComponentName;->flattenToShortString()Ljava/lang/String;

    move-result-object v1

    const-string v3, ":"

    .line 67
    invoke-virtual {v0, v3}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v0

    array-length v3, v0

    move v4, v2

    :goto_29
    if-ge v4, v3, :cond_3f

    aget-object v5, v0, v4

    .line 68
    invoke-virtual {v5, p0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_3d

    invoke-virtual {v5, v1}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v5

    if-eqz v5, :cond_3a

    goto :goto_3d

    :cond_3a
    add-int/lit8 v4, v4, 0x1

    goto :goto_29

    :cond_3d
    :goto_3d
    const/4 p0, 0x1

    return p0

    :cond_3f
    return v2
.end method

.method public static isAdminActive(Landroid/content/Context;)Z
    .registers 5

    const-string v0, "device_policy"

    .line 46
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/admin/DevicePolicyManager;

    const/4 v1, 0x0

    if-nez v0, :cond_c

    return v1

    .line 42
    :cond_c
    :try_start_c
    new-instance v2, Landroid/content/ComponentName;

    const-class v3, Lcom/etherealnymph/dim/LockAdminReceiver;

    invoke-direct {v2, p0, v3}, Landroid/content/ComponentName;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 51
    invoke-virtual {v0, v2}, Landroid/app/admin/DevicePolicyManager;->isAdminActive(Landroid/content/ComponentName;)Z

    move-result p0
    :try_end_17
    .catchall {:try_start_c .. :try_end_17} :catchall_18

    return p0

    :catchall_18
    return v1
.end method

.method public static lock(Landroid/content/Context;)I
    .registers 7

    .line 96
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->effective(Landroid/content/Context;)I

    move-result v0

    const-string v1, "device_policy"

    const/4 v2, 0x0

    const/4 v3, 0x2

    const/4 v4, 0x3

    const/4 v5, 0x1

    if-ne v0, v3, :cond_34

    .line 98
    invoke-static {}, Lcom/etherealnymph/dim/DimAccessibilityService;->peek()Lcom/etherealnymph/dim/DimAccessibilityService;

    move-result-object v0

    if-eqz v0, :cond_1d

    const/16 v3, 0x8

    .line 53
    :try_start_14
    invoke-virtual {v0, v3}, Landroid/accessibilityservice/AccessibilityService;->performGlobalAction(I)Z

    move-result v0
    :try_end_18
    .catchall {:try_start_14 .. :try_end_18} :catchall_19

    goto :goto_1a

    :catchall_19
    move v0, v2

    :goto_1a
    if-eqz v0, :cond_1d

    return v5

    .line 102
    :cond_1d
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->isAdminActive(Landroid/content/Context;)Z

    move-result v0

    if-eqz v0, :cond_33

    .line 112
    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/admin/DevicePolicyManager;

    if-nez p0, :cond_2c

    goto :goto_30

    .line 117
    :cond_2c
    :try_start_2c
    invoke-virtual {p0}, Landroid/app/admin/DevicePolicyManager;->lockNow()V
    :try_end_2f
    .catch Ljava/lang/SecurityException; {:try_start_2c .. :try_end_2f} :catch_30
    .catch Ljava/lang/IllegalStateException; {:try_start_2c .. :try_end_2f} :catch_30

    move v2, v5

    :catch_30
    :goto_30
    if-eqz v2, :cond_33

    move v4, v5

    :cond_33
    return v4

    :cond_34
    if-ne v0, v4, :cond_47

    .line 112
    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/admin/DevicePolicyManager;

    if-nez p0, :cond_3f

    goto :goto_43

    .line 117
    :cond_3f
    :try_start_3f
    invoke-virtual {p0}, Landroid/app/admin/DevicePolicyManager;->lockNow()V
    :try_end_42
    .catch Ljava/lang/SecurityException; {:try_start_3f .. :try_end_42} :catch_43
    .catch Ljava/lang/IllegalStateException; {:try_start_3f .. :try_end_42} :catch_43

    move v2, v5

    :catch_43
    :goto_43
    if-eqz v2, :cond_46

    move v4, v5

    :cond_46
    return v4

    :cond_47
    return v3
.end method

.method public static method(Landroid/content/Context;)Ljava/lang/String;
    .registers 3

    .line 24
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    const-string v0, "method"

    const-string v1, "auto"

    invoke-interface {p0, v0, v1}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static option(Landroid/content/Context;Ljava/lang/String;I)I
    .registers 5

    const-string v0, "display"

    const/4 v1, 0x0

    .line 27
    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    .line 31
    invoke-interface {p0, p1, v1}, Landroid/content/SharedPreferences;->getInt(Ljava/lang/String;I)I

    move-result p0

    if-ltz p0, :cond_10

    if-ge p0, p2, :cond_10

    move v1, p0

    :cond_10
    return v1
.end method

.method private static row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;
    .registers 10

    .line 78
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 79
    new-instance v1, Landroid/widget/TextView;

    invoke-direct {v1, v0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 80
    invoke-virtual {v1, p1}, Landroid/widget/TextView;->setText(I)V

    .line 81
    sget-object v2, Landroid/graphics/Typeface;->DEFAULT_BOLD:Landroid/graphics/Typeface;

    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    const/high16 v2, 0x41600000    # 14.0f

    .line 82
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextSize(F)V

    .line 48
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

    .line 83
    :goto_34
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextColor(I)V

    const/16 v2, 0xc

    .line 84
    invoke-static {v0, v2}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v2

    invoke-virtual {v1, v5, v2, v5, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 85
    invoke-virtual {p0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 86
    new-instance v2, Landroid/widget/Spinner;

    invoke-direct {v2, v0, v5}, Landroid/widget/Spinner;-><init>(Landroid/content/Context;I)V

    .line 87
    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v4

    invoke-virtual {v2, v4}, Landroid/view/View;->setId(I)V

    .line 88
    invoke-virtual {v2}, Landroid/view/View;->getId()I

    move-result v4

    invoke-virtual {v1, v4}, Landroid/view/View;->setLabelFor(I)V

    .line 89
    invoke-virtual {v2, p1}, Landroid/widget/Spinner;->setPromptId(I)V

    const p1, 0x1090008

    .line 90
    invoke-static {v0, p2, p1}, Landroid/widget/ArrayAdapter;->createFromResource(Landroid/content/Context;II)Landroid/widget/ArrayAdapter;

    move-result-object p1

    const p2, 0x1090009

    .line 92
    invoke-virtual {p1, p2}, Landroid/widget/ArrayAdapter;->setDropDownViewResource(I)V

    .line 93
    invoke-virtual {v2, p1}, Landroid/widget/Spinner;->setAdapter(Landroid/widget/SpinnerAdapter;)V

    .line 94
    invoke-virtual {v2, p3}, Landroid/widget/AdapterView;->setSelection(I)V

    .line 95
    invoke-static {v0, v3}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result p1

    invoke-virtual {v2, p1}, Landroid/view/View;->setMinimumHeight(I)V

    const/4 p1, -0x1

    const/4 p2, -0x2

    .line 96
    invoke-virtual {p0, v2, p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;II)V

    return-object v2
.end method

.method public static setBallPosition(Lcom/etherealnymph/dim/DimAccessibilityService;II)V
    .registers 4

    .line 60
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    const-string v0, "ball_x"

    invoke-interface {p0, v0, p1}, Landroid/content/SharedPreferences$Editor;->putInt(Ljava/lang/String;I)Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    const-string p1, "ball_y"

    invoke-interface {p0, p1, p2}, Landroid/content/SharedPreferences$Editor;->putInt(Ljava/lang/String;I)Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    return-void
.end method

.method public static setFloating(Landroid/content/Context;Z)V
    .registers 3

    .line 36
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    const-string v0, "floating"

    invoke-interface {p0, v0, p1}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    return-void
.end method

.method public static setHaptics(Landroid/app/Activity;Z)V
    .registers 3

    .line 44
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    const-string v0, "haptics"

    invoke-interface {p0, v0, p1}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    return-void
.end method

.method public static setMethod(Landroid/app/Activity;Ljava/lang/String;)V
    .registers 3

    .line 28
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->sp(Landroid/content/Context;)Landroid/content/SharedPreferences;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    const-string v0, "method"

    invoke-interface {p0, v0, p1}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    return-void
.end method

.method static show(Landroid/app/Activity;)Landroid/app/AlertDialog;
    .registers 12

    .line 101
    new-instance v0, Landroid/app/AlertDialog$Builder;

    const/high16 v1, 0x7f080000

    invoke-direct {v0, p0, v1}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const v1, 0x7f040001

    .line 102
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setIcon(I)Landroid/app/AlertDialog$Builder;

    .line 103
    invoke-virtual {v0}, Landroid/app/AlertDialog$Builder;->getContext()Landroid/content/Context;

    move-result-object v1

    .line 104
    new-instance v2, Landroid/widget/ScrollView;

    invoke-direct {v2, v1}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    .line 105
    new-instance v3, Landroid/widget/LinearLayout;

    invoke-direct {v3, v1}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v4, 0x1

    .line 106
    invoke-virtual {v3, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v4, 0x18

    .line 107
    invoke-static {v1, v4}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v5

    invoke-static {v1, v4}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v4

    const/16 v6, 0x8

    invoke-static {v1, v6}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v6

    const/4 v7, 0x0

    invoke-virtual {v3, v5, v7, v4, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 108
    invoke-virtual {v2, v3}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    const-string v4, "theme"

    const/4 v5, 0x3

    .line 110
    invoke-static {p0, v4, v5}, Lcom/etherealnymph/dim/Prefs;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v4

    const v5, 0x7f07000f

    const v6, 0x7f020002

    .line 109
    invoke-static {v3, v5, v6, v4}, Lcom/etherealnymph/dim/Prefs;->row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;

    move-result-object v4

    const-string v5, "font"

    const/4 v6, 0x4

    .line 112
    invoke-static {p0, v5, v6}, Lcom/etherealnymph/dim/Prefs;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v5

    const v8, 0x7f07000e

    const/high16 v9, 0x7f020000

    .line 111
    invoke-static {v3, v8, v9, v5}, Lcom/etherealnymph/dim/Prefs;->row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;

    move-result-object v5

    const-string v8, "width"

    .line 114
    invoke-static {p0, v8, v6}, Lcom/etherealnymph/dim/Prefs;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v6

    const v8, 0x7f070011

    const v9, 0x7f020001

    .line 113
    invoke-static {v3, v8, v9, v6}, Lcom/etherealnymph/dim/Prefs;->row(Landroid/widget/LinearLayout;III)Landroid/widget/Spinner;

    move-result-object v6

    .line 115
    new-instance v8, Landroid/widget/TextView;

    invoke-direct {v8, v1}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v9, 0x7f07000c

    .line 116
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setText(I)V

    const/high16 v9, 0x41500000    # 13.0f

    .line 117
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setTextSize(F)V

    const/16 v9, 0xa

    .line 118
    invoke-static {v1, v9}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v9

    const/4 v10, 0x6

    invoke-static {v1, v10}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v10

    invoke-virtual {v8, v7, v9, v7, v10}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 119
    invoke-virtual {v3, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    invoke-static {v3}, Lcom/etherealnymph/AuthorLink;->addTo(Landroid/widget/LinearLayout;)V

    const v3, 0x7f070010

    .line 120
    invoke-virtual {v0, v3}, Landroid/app/AlertDialog$Builder;->setTitle(I)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    invoke-virtual {v0, v2}, Landroid/app/AlertDialog$Builder;->setView(Landroid/view/View;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const/high16 v2, 0x1040000

    const/4 v3, 0x0

    .line 121
    invoke-virtual {v0, v2, v3}, Landroid/app/AlertDialog$Builder;->setNegativeButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v2, Lcom/etherealnymph/dim/DisplayOptions$$ExternalSyntheticLambda1;

    invoke-direct {v2, p0, v4, v5, v6}, Lcom/etherealnymph/dim/DisplayOptions$$ExternalSyntheticLambda1;-><init>(Landroid/app/Activity;Landroid/widget/Spinner;Landroid/widget/Spinner;Landroid/widget/Spinner;)V

    const p0, 0x7f07000d

    .line 122
    invoke-virtual {v0, p0, v2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 127
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    move-result-object p0

    .line 128
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v0

    if-eqz v0, :cond_cc

    .line 129
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/16 v2, 0x1cc

    invoke-static {v1, v2}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;I)I

    move-result v2

    .line 130
    invoke-virtual {v1}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v1

    iget v1, v1, Landroid/util/DisplayMetrics;->widthPixels:I

    .line 129
    invoke-static {v2, v1}, Ljava/lang/Math;->min(II)I

    move-result v1

    const/4 v2, -0x2

    invoke-virtual {v0, v1, v2}, Landroid/view/Window;->setLayout(II)V

    :cond_cc
    return-object p0
.end method

.method private static sp(Landroid/content/Context;)Landroid/content/SharedPreferences;
    .registers 3

    .line 20
    invoke-virtual {p0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p0

    const-string v0, "dim"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    return-object p0
.end method
