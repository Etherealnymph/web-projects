.class abstract Lcom/etherealnymph/guanlan/CrashLog;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field private static final FONTS:[Ljava/lang/String;

.field private static final SCALES:[F

.field private static final SIZES:[Ljava/lang/String;

.field private static final THEMES:[Ljava/lang/String;

.field private static final WIDTHS:[I


# direct methods
.method static synthetic constructor <clinit>()V
    .registers 4

    const-string v0, "\u65e5\u95f4"

    const-string v1, "\u591c\u95f4"

    const-string v2, "\u8ddf\u968f\u7cfb\u7edf"

    .line 21
    filled-new-array {v2, v0, v1}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/guanlan/CrashLog;->THEMES:[Ljava/lang/String;

    const-string v0, "\u5927 \u00b7 115%"

    const-string v1, "\u7279\u5927 \u00b7 130%"

    const-string v3, "\u5c0f \u00b7 90%"

    .line 22
    filled-new-array {v2, v3, v0, v1}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/guanlan/CrashLog;->FONTS:[Ljava/lang/String;

    const-string v0, "\u6807\u51c6 \u00b7 480 dp"

    const-string v1, "\u5bbd\u5c4f \u00b7 720 dp"

    const-string v2, "\u81ea\u9002\u5e94"

    const-string v3, "\u7d27\u51d1 \u00b7 360 dp"

    .line 23
    filled-new-array {v2, v3, v0, v1}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/guanlan/CrashLog;->SIZES:[Ljava/lang/String;

    const/16 v0, 0x1e0

    const/16 v1, 0x2d0

    const/4 v2, 0x0

    const/16 v3, 0x168

    .line 24
    filled-new-array {v2, v3, v0, v1}, [I

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/guanlan/CrashLog;->WIDTHS:[I

    const/4 v0, 0x4

    new-array v0, v0, [F

    .line 25
    fill-array-data v0, :array_3c

    sput-object v0, Lcom/etherealnymph/guanlan/CrashLog;->SCALES:[F

    return-void

    :array_3c
    .array-data 4
        0x3f800000    # 1.0f
        0x3f666666    # 0.9f
        0x3f933333    # 1.15f
        0x3fa66666    # 1.3f
    .end array-data
.end method

.method static apply(Landroid/app/Activity;)V
    .registers 5

    .line 39
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    const-string v1, "theme"

    const/4 v2, 0x3

    invoke-static {v0, v1, v2}, Lcom/etherealnymph/guanlan/CrashLog;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v0

    .line 40
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v1

    const-string v2, "font"

    const/4 v3, 0x4

    invoke-static {v1, v2, v3}, Lcom/etherealnymph/guanlan/CrashLog;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v1

    if-nez v0, :cond_1b

    if-nez v1, :cond_1b

    return-void

    .line 42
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

    .line 44
    :goto_2a
    iput v0, v2, Landroid/content/res/Configuration;->uiMode:I

    :cond_2c
    if-eqz v1, :cond_43

    .line 45
    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    .line 46
    invoke-virtual {v0}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v0

    iget v0, v0, Landroid/content/res/Configuration;->fontScale:F

    sget-object v3, Lcom/etherealnymph/guanlan/CrashLog;->SCALES:[F

    aget v1, v3, v1

    mul-float/2addr v0, v1

    iput v0, v2, Landroid/content/res/Configuration;->fontScale:F

    .line 47
    :cond_43
    invoke-virtual {p0, v2}, Landroid/view/ContextThemeWrapper;->applyOverrideConfiguration(Landroid/content/res/Configuration;)V

    return-void
.end method

.method private static buildReport(Landroid/content/Context;Ljava/lang/Throwable;Ljava/lang/String;)Ljava/lang/String;
    .registers 8

    const-string v0, " ("

    .line 107
    new-instance v1, Ljava/lang/StringBuilder;

    const/16 v2, 0x1000

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(I)V

    const-string v2, "time     : "

    .line 108
    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    new-instance v2, Ljava/text/SimpleDateFormat;

    const-string v3, "yyyy-MM-dd HH:mm:ss Z"

    sget-object v4, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-direct {v2, v3, v4}, Ljava/text/SimpleDateFormat;-><init>(Ljava/lang/String;Ljava/util/Locale;)V

    new-instance v3, Ljava/util/Date;

    invoke-direct {v3}, Ljava/util/Date;-><init>()V

    .line 109
    invoke-virtual {v2, v3}, Ljava/text/DateFormat;->format(Ljava/util/Date;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v2, "\nphase    : "

    .line 110
    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 111
    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p2, "\npackage  : "

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 112
    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const/16 p2, 0xa

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 114
    :try_start_3c
    invoke-virtual {p0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object p2

    .line 115
    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object p0

    const/4 v2, 0x0

    invoke-virtual {p2, p0, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object p0

    const-string p2, "version  : "

    .line 116
    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-object p2, p0, Landroid/content/pm/PackageInfo;->versionName:Ljava/lang/String;

    .line 117
    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 118
    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget p0, p0, Landroid/content/pm/PackageInfo;->versionCode:I

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p0, ")\n"

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    :try_end_60
    .catchall {:try_start_3c .. :try_end_60} :catchall_61

    goto :goto_66

    :catchall_61
    const-string p0, "version  : unknown\n"

    .line 120
    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :goto_66
    const-string p0, "device   : "

    .line 122
    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    sget-object p0, Landroid/os/Build;->MANUFACTURER:Ljava/lang/String;

    .line 123
    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const/16 p0, 0x20

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    sget-object p0, Landroid/os/Build;->MODEL:Ljava/lang/String;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 124
    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    sget-object p0, Landroid/os/Build;->DEVICE:Ljava/lang/String;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, ")\nandroid  : "

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 125
    sget-object p0, Landroid/os/Build$VERSION;->RELEASE:Ljava/lang/String;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, " / API "

    .line 126
    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    sget p0, Landroid/os/Build$VERSION;->SDK_INT:I

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p0, "\nbuild    : "

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 127
    sget-object p0, Landroid/os/Build;->DISPLAY:Ljava/lang/String;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, "\nthread   : "

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 128
    invoke-static {}, Ljava/lang/Thread;->currentThread()Ljava/lang/Thread;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/Thread;->getName()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, "\n\n"

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 130
    invoke-static {p1}, Landroid/util/Log;->getStackTraceString(Ljava/lang/Throwable;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 131
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method static dark(Landroid/content/Context;)Z
    .registers 2

    .line 51
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object p0

    invoke-virtual {p0}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object p0

    iget p0, p0, Landroid/content/res/Configuration;->uiMode:I

    and-int/lit8 p0, p0, 0x30

    const/16 v0, 0x20

    if-ne p0, v0, :cond_12

    const/4 p0, 0x1

    goto :goto_13

    :cond_12
    const/4 p0, 0x0

    :goto_13
    return p0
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

.method static fit(Landroid/widget/FrameLayout;)V
    .registers 5

    .line 62
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 63
    sget-object v1, Lcom/etherealnymph/guanlan/CrashLog;->WIDTHS:[I

    const-string v2, "width"

    const/4 v3, 0x4

    invoke-static {v0, v2, v3}, Lcom/etherealnymph/guanlan/CrashLog;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v2

    aget v1, v1, v2

    if-nez v1, :cond_12

    return-void

    .line 65
    :cond_12
    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v2

    check-cast v2, Landroid/view/View;

    .line 66
    invoke-static {v0, v1}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v0

    .line 67
    new-instance v1, Lcom/etherealnymph/guanlan/DisplayOptions$$ExternalSyntheticLambda1;

    invoke-direct {v1, p0, v0}, Lcom/etherealnymph/guanlan/DisplayOptions$$ExternalSyntheticLambda1;-><init>(Landroid/widget/FrameLayout;I)V

    invoke-virtual {v2, v1}, Landroid/view/View;->addOnLayoutChangeListener(Landroid/view/View$OnLayoutChangeListener;)V

    return-void
.end method

.method private static option(Landroid/content/Context;Ljava/lang/String;I)I
    .registers 5

    const-string v0, "display"

    const/4 v1, 0x0

    .line 30
    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    .line 34
    invoke-interface {p0, p1, v1}, Landroid/content/SharedPreferences;->getInt(Ljava/lang/String;I)I

    move-result p0

    if-ltz p0, :cond_10

    if-ge p0, p2, :cond_10

    move v1, p0

    :cond_10
    return v1
.end method

.method static read(Landroid/content/Context;)Ljava/lang/String;
    .registers 7

    const/4 v0, 0x0

    .line 50
    :try_start_1
    new-instance v1, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p0

    const-string v2, "last-crash.txt"

    invoke-direct {v1, p0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 51
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result p0

    if-eqz p0, :cond_5c

    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v2

    const-wide/16 v4, 0x0

    cmp-long p0, v2, v4

    if-nez p0, :cond_1d

    goto :goto_5c

    .line 54
    :cond_1d
    new-instance p0, Ljava/io/FileInputStream;

    invoke-direct {p0, v1}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_22
    .catchall {:try_start_1 .. :try_end_22} :catchall_5d

    .line 55
    :try_start_22
    new-instance v1, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v1}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v2, 0x1000

    new-array v2, v2, [B

    .line 58
    :goto_2b
    invoke-virtual {p0, v2}, Ljava/io/FileInputStream;->read([B)I

    move-result v3

    const/4 v4, -0x1

    const/4 v5, 0x0

    if-eq v3, v4, :cond_37

    .line 59
    invoke-virtual {v1, v2, v5, v3}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_2b

    .line 61
    :cond_37
    sget-object v2, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v2}, Ljava/nio/charset/Charset;->name()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/io/ByteArrayOutputStream;->toString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 62
    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v2

    const v3, 0xbb80

    if-le v2, v3, :cond_4e

    invoke-virtual {v1, v5, v3}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v1
    :try_end_4e
    .catchall {:try_start_22 .. :try_end_4e} :catchall_52

    .line 63
    :cond_4e
    :try_start_4e
    invoke-virtual {p0}, Ljava/io/FileInputStream;->close()V
    :try_end_51
    .catchall {:try_start_4e .. :try_end_51} :catchall_5d

    return-object v1

    :catchall_52
    move-exception v1

    .line 54
    :try_start_53
    invoke-virtual {p0}, Ljava/io/FileInputStream;->close()V
    :try_end_56
    .catchall {:try_start_53 .. :try_end_56} :catchall_57

    goto :goto_5b

    :catchall_57
    move-exception p0

    :try_start_58
    invoke-virtual {v1, p0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_5b
    throw v1
    :try_end_5c
    .catchall {:try_start_58 .. :try_end_5c} :catchall_5d

    :cond_5c
    :goto_5c
    return-object v0

    :catchall_5d
    move-exception p0

    const-string v1, "Guanlan"

    const-string v2, "Could not read crash log"

    .line 65
    invoke-static {v1, v2, p0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    return-object v0
.end method

.method static readCurrent(Landroid/content/Context;)Ljava/lang/String;
    .registers 7

    const-string v0, "version  : "

    .line 88
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->read(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    if-nez v1, :cond_a

    return-object v2

    .line 93
    :cond_a
    :try_start_a
    invoke-virtual {p0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v3

    .line 94
    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x0

    invoke-virtual {v3, v4, v5}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v3

    .line 95
    iget-object v4, v3, Landroid/content/pm/PackageInfo;->versionName:Ljava/lang/String;

    iget v3, v3, Landroid/content/pm/PackageInfo;->versionCode:I

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, " ("

    invoke-virtual {v5, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, ")"

    invoke-virtual {v5, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 96
    invoke-virtual {v1, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0
    :try_end_38
    .catchall {:try_start_a .. :try_end_38} :catchall_4f

    if-nez v0, :cond_4f

    .line 72
    :try_start_3a
    new-instance v0, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p0

    const-string v1, "last-crash.txt"

    invoke-direct {v0, p0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 73
    invoke-virtual {v0}, Ljava/io/File;->exists()Z

    move-result p0

    if-eqz p0, :cond_4e

    .line 75
    invoke-virtual {v0}, Ljava/io/File;->delete()Z
    :try_end_4e
    .catchall {:try_start_3a .. :try_end_4e} :catchall_4e

    :catchall_4e
    :cond_4e
    return-object v2

    :catchall_4f
    :cond_4f
    return-object v1
.end method

.method private static row(Landroid/widget/LinearLayout;Ljava/lang/String;[Ljava/lang/String;I)Landroid/widget/Spinner;
    .registers 8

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

    .line 86
    invoke-static {v0}, Lcom/etherealnymph/guanlan/CrashLog;->dark(Landroid/content/Context;)Z

    move-result v2

    if-eqz v2, :cond_20

    const v2, -0x6e3401

    goto :goto_23

    :cond_20
    const v2, -0xdda557

    :goto_23
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextColor(I)V

    const/16 v2, 0xc

    .line 87
    invoke-static {v0, v2}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v2

    const/4 v3, 0x0

    invoke-virtual {v1, v3, v2, v3, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 88
    invoke-virtual {p0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 89
    new-instance v2, Landroid/widget/Spinner;

    invoke-direct {v2, v0, v3}, Landroid/widget/Spinner;-><init>(Landroid/content/Context;I)V

    .line 90
    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setId(I)V

    .line 91
    invoke-virtual {v2}, Landroid/view/View;->getId()I

    move-result v3

    invoke-virtual {v1, v3}, Landroid/view/View;->setLabelFor(I)V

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

    const/16 p1, 0x30

    .line 97
    invoke-static {v0, p1}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result p1

    invoke-virtual {v2, p1}, Landroid/view/View;->setMinimumHeight(I)V

    const/4 p1, -0x1

    const/4 p2, -0x2

    .line 98
    invoke-virtual {p0, v2, p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;II)V

    return-object v2
.end method

.method static show(Landroid/app/Activity;)Landroid/app/AlertDialog;
    .registers 12

    .line 103
    new-instance v0, Landroid/app/AlertDialog$Builder;

    const/high16 v1, 0x7f060000

    invoke-direct {v0, p0, v1}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const v1, 0x7f020001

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
    invoke-static {v1, v4}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v5

    invoke-static {v1, v4}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v4

    const/16 v6, 0x8

    invoke-static {v1, v6}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v6

    const/4 v7, 0x0

    invoke-virtual {v3, v5, v7, v4, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 110
    invoke-virtual {v2, v3}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 111
    sget-object v4, Lcom/etherealnymph/guanlan/CrashLog;->THEMES:[Ljava/lang/String;

    const-string v5, "theme"

    const/4 v6, 0x3

    invoke-static {p0, v5, v6}, Lcom/etherealnymph/guanlan/CrashLog;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v5

    const-string v6, "\u4e3b\u9898"

    invoke-static {v3, v6, v4, v5}, Lcom/etherealnymph/guanlan/CrashLog;->row(Landroid/widget/LinearLayout;Ljava/lang/String;[Ljava/lang/String;I)Landroid/widget/Spinner;

    move-result-object v4

    .line 112
    sget-object v5, Lcom/etherealnymph/guanlan/CrashLog;->FONTS:[Ljava/lang/String;

    const-string v6, "font"

    const/4 v8, 0x4

    invoke-static {p0, v6, v8}, Lcom/etherealnymph/guanlan/CrashLog;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v6

    const-string v9, "\u5b57\u4f53\u5927\u5c0f"

    invoke-static {v3, v9, v5, v6}, Lcom/etherealnymph/guanlan/CrashLog;->row(Landroid/widget/LinearLayout;Ljava/lang/String;[Ljava/lang/String;I)Landroid/widget/Spinner;

    move-result-object v5

    .line 113
    sget-object v6, Lcom/etherealnymph/guanlan/CrashLog;->SIZES:[Ljava/lang/String;

    const-string v9, "width"

    invoke-static {p0, v9, v8}, Lcom/etherealnymph/guanlan/CrashLog;->option(Landroid/content/Context;Ljava/lang/String;I)I

    move-result v8

    const-string v9, "\u9ed8\u8ba4\u7a97\u53e3\u5927\u5c0f"

    invoke-static {v3, v9, v6, v8}, Lcom/etherealnymph/guanlan/CrashLog;->row(Landroid/widget/LinearLayout;Ljava/lang/String;[Ljava/lang/String;I)Landroid/widget/Spinner;

    move-result-object v6

    .line 114
    new-instance v8, Landroid/widget/TextView;

    invoke-direct {v8, v1}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const-string v9, "\u7a97\u53e3\u5927\u5c0f\u9650\u5236\u5185\u5bb9\u5bbd\u5ea6\uff0c\u5c0f\u5c4f\u5e55\u4f1a\u81ea\u52a8\u9002\u914d\u3002\u4fdd\u5b58\u540e\u91cd\u65b0\u52a0\u8f7d\u3002"

    .line 115
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/high16 v9, 0x41500000    # 13.0f

    .line 116
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setTextSize(F)V

    const/16 v9, 0xa

    .line 117
    invoke-static {v1, v9}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v9

    const/4 v10, 0x6

    invoke-static {v1, v10}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v10

    invoke-virtual {v8, v7, v9, v7, v10}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 118
    invoke-virtual {v3, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    invoke-static {v3}, Lcom/etherealnymph/AuthorLink;->addTo(Landroid/widget/LinearLayout;)V

    const-string v3, "\u663e\u793a\u8bbe\u7f6e"

    .line 119
    invoke-virtual {v0, v3}, Landroid/app/AlertDialog$Builder;->setTitle(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    invoke-virtual {v0, v2}, Landroid/app/AlertDialog$Builder;->setView(Landroid/view/View;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const-string v2, "\u53d6\u6d88"

    const/4 v3, 0x0

    .line 120
    invoke-virtual {v0, v2, v3}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v2, Lcom/etherealnymph/guanlan/DisplayOptions$$ExternalSyntheticLambda0;

    invoke-direct {v2, p0, v4, v5, v6}, Lcom/etherealnymph/guanlan/DisplayOptions$$ExternalSyntheticLambda0;-><init>(Landroid/app/Activity;Landroid/widget/Spinner;Landroid/widget/Spinner;Landroid/widget/Spinner;)V

    const-string p0, "\u4fdd\u5b58"

    .line 121
    invoke-virtual {v0, p0, v2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 126
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    move-result-object p0

    .line 127
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v0

    if-eqz v0, :cond_c4

    .line 128
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/16 v2, 0x1cc

    invoke-static {v1, v2}, Lcom/etherealnymph/guanlan/CrashLog;->dp(Landroid/content/Context;I)I

    move-result v2

    .line 129
    invoke-virtual {v1}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v1

    iget v1, v1, Landroid/util/DisplayMetrics;->widthPixels:I

    .line 128
    invoke-static {v2, v1}, Ljava/lang/Math;->min(II)I

    move-result v1

    const/4 v2, -0x2

    invoke-virtual {v0, v1, v2}, Landroid/view/Window;->setLayout(II)V

    :cond_c4
    return-object p0
.end method

.method static declared-synchronized write(Landroid/content/Context;Ljava/lang/Throwable;Ljava/lang/String;)V
    .registers 7

    const-class v0, Lcom/etherealnymph/guanlan/CrashLog;

    monitor-enter v0

    .line 28
    :try_start_3
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/guanlan/CrashLog;->buildReport(Landroid/content/Context;Ljava/lang/Throwable;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2
    :try_end_7
    .catchall {:try_start_3 .. :try_end_7} :catchall_6b

    .line 30
    :try_start_7
    new-instance v1, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v2

    const-string v3, "last-crash.txt"

    invoke-direct {v1, v2, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 31
    new-instance v2, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p0

    const-string v3, "last-crash.txt.tmp"

    invoke-direct {v2, p0, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 32
    new-instance p0, Ljava/io/FileOutputStream;

    invoke-direct {p0, v2}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_22
    .catchall {:try_start_7 .. :try_end_22} :catchall_5c

    .line 33
    :try_start_22
    sget-object v3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p2, v3}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v3

    invoke-virtual {p0, v3}, Ljava/io/FileOutputStream;->write([B)V

    .line 34
    invoke-virtual {p0}, Ljava/io/OutputStream;->flush()V
    :try_end_2e
    .catchall {:try_start_22 .. :try_end_2e} :catchall_52

    .line 35
    :try_start_2e
    invoke-virtual {p0}, Ljava/io/FileOutputStream;->close()V

    .line 36
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result p0

    if-eqz p0, :cond_44

    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    move-result p0

    if-nez p0, :cond_44

    const-string p0, "Guanlan"

    const-string v3, "Could not replace old crash log"

    .line 37
    invoke-static {p0, v3}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I

    .line 39
    :cond_44
    invoke-virtual {v2, v1}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    move-result p0

    if-nez p0, :cond_64

    const-string p0, "Guanlan"

    const-string v1, "Could not publish crash log"

    .line 40
    invoke-static {p0, v1}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I
    :try_end_51
    .catchall {:try_start_2e .. :try_end_51} :catchall_5c

    goto :goto_64

    :catchall_52
    move-exception v1

    .line 32
    :try_start_53
    invoke-virtual {p0}, Ljava/io/FileOutputStream;->close()V
    :try_end_56
    .catchall {:try_start_53 .. :try_end_56} :catchall_57

    goto :goto_5b

    :catchall_57
    move-exception p0

    :try_start_58
    invoke-virtual {v1, p0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_5b
    throw v1
    :try_end_5c
    .catchall {:try_start_58 .. :try_end_5c} :catchall_5c

    :catchall_5c
    move-exception p0

    :try_start_5d
    const-string v1, "Guanlan"

    const-string v2, "Could not write crash log"

    .line 43
    invoke-static {v1, v2, p0}, Landroid/util/Log;->e(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    :cond_64
    :goto_64
    const-string p0, "Guanlan"

    .line 45
    invoke-static {p0, p2, p1}, Landroid/util/Log;->e(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I
    :try_end_69
    .catchall {:try_start_5d .. :try_end_69} :catchall_6b

    .line 46
    monitor-exit v0

    return-void

    :catchall_6b
    move-exception p0

    monitor-exit v0

    throw p0
.end method
