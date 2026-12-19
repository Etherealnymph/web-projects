.class public final Lcom/etherealnymph/dimtap/DimApp;
.super Landroid/app/Application;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field private checked:Z

.field private report:Ljava/io/File;


# direct methods
.method public constructor <init>()V
    .registers 1

    .line 11
    invoke-direct {p0}, Landroid/app/Application;-><init>()V

    return-void
.end method


# virtual methods
.method final hasCrashReport()Z
    .registers 2

    .line 31
    iget-boolean v0, p0, Lcom/etherealnymph/dimtap/DimApp;->checked:Z

    if-eqz v0, :cond_6

    const/4 p0, 0x0

    return p0

    :cond_6
    const/4 v0, 0x1

    .line 32
    iput-boolean v0, p0, Lcom/etherealnymph/dimtap/DimApp;->checked:Z

    const-string v0, "last-crash"

    .line 33
    invoke-virtual {p0, v0}, Landroid/content/Context;->getFileStreamPath(Ljava/lang/String;)Ljava/io/File;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/dimtap/DimApp;->report:Ljava/io/File;

    .line 34
    invoke-virtual {v0}, Ljava/io/File;->isFile()Z

    move-result p0

    return p0
.end method

.method public final onCreate()V
    .registers 3

    .line 17
    invoke-super {p0}, Landroid/app/Application;->onCreate()V

    .line 18
    invoke-static {}, Ljava/lang/Thread;->getDefaultUncaughtExceptionHandler()Ljava/lang/Thread$UncaughtExceptionHandler;

    move-result-object v0

    .line 19
    new-instance v1, Lcom/etherealnymph/dimtap/DimApp$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, v0}, Lcom/etherealnymph/dimtap/DimApp$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dimtap/DimApp;Ljava/lang/Thread$UncaughtExceptionHandler;)V

    invoke-static {v1}, Ljava/lang/Thread;->setDefaultUncaughtExceptionHandler(Ljava/lang/Thread$UncaughtExceptionHandler;)V

    return-void
.end method

.method final readReport()Ljava/lang/String;
    .registers 4

    .line 38
    iget-object v0, p0, Lcom/etherealnymph/dimtap/DimApp;->report:Ljava/io/File;

    if-nez v0, :cond_c

    const-string v0, "last-crash"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getFileStreamPath(Ljava/lang/String;)Ljava/io/File;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/dimtap/DimApp;->report:Ljava/io/File;

    .line 40
    :cond_c
    :try_start_c
    new-instance v0, Ljava/lang/String;

    iget-object v1, p0, Lcom/etherealnymph/dimtap/DimApp;->report:Ljava/io/File;

    invoke-virtual {v1}, Ljava/io/File;->toPath()Ljava/nio/file/Path;

    move-result-object v1

    invoke-static {v1}, Ljava/nio/file/Files;->readAllBytes(Ljava/nio/file/Path;)[B

    move-result-object v1

    sget-object v2, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v0, v1, v2}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V
    :try_end_1d
    .catch Ljava/io/IOException; {:try_start_c .. :try_end_1d} :catch_25
    .catchall {:try_start_c .. :try_end_1d} :catchall_23

    .line 44
    :goto_1d
    iget-object p0, p0, Lcom/etherealnymph/dimtap/DimApp;->report:Ljava/io/File;

    invoke-virtual {p0}, Ljava/io/File;->delete()Z

    return-object v0

    :catchall_23
    move-exception v0

    goto :goto_28

    :catch_25
    :try_start_25
    const-string v0, ""
    :try_end_27
    .catchall {:try_start_25 .. :try_end_27} :catchall_23

    goto :goto_1d

    :goto_28
    iget-object p0, p0, Lcom/etherealnymph/dimtap/DimApp;->report:Ljava/io/File;

    invoke-virtual {p0}, Ljava/io/File;->delete()Z

    .line 45
    throw v0
.end method
