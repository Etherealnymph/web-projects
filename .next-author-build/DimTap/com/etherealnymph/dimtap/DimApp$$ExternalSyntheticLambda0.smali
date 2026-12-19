.class public final synthetic Lcom/etherealnymph/dimtap/DimApp$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Thread$UncaughtExceptionHandler;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/dimtap/DimApp;

.field public final synthetic f$1:Ljava/lang/Thread$UncaughtExceptionHandler;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/dimtap/DimApp;Ljava/lang/Thread$UncaughtExceptionHandler;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/dimtap/DimApp$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/dimtap/DimApp;

    iput-object p2, p0, Lcom/etherealnymph/dimtap/DimApp$$ExternalSyntheticLambda0;->f$1:Ljava/lang/Thread$UncaughtExceptionHandler;

    return-void
.end method


# virtual methods
.method public final uncaughtException(Ljava/lang/Thread;Ljava/lang/Throwable;)V
    .registers 7

    iget-object v0, p0, Lcom/etherealnymph/dimtap/DimApp$$ExternalSyntheticLambda0;->f$1:Ljava/lang/Thread$UncaughtExceptionHandler;

    sget v1, Lcom/etherealnymph/dimtap/DimApp;->$r8$clinit:I

    iget-object p0, p0, Lcom/etherealnymph/dimtap/DimApp$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/dimtap/DimApp;

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 20
    :try_start_9
    new-instance v1, Ljava/io/PrintWriter;

    const-string v2, "last-crash"

    const/4 v3, 0x0

    invoke-virtual {p0, v2, v3}, Landroid/content/Context;->openFileOutput(Ljava/lang/String;I)Ljava/io/FileOutputStream;

    move-result-object p0

    invoke-direct {v1, p0}, Ljava/io/PrintWriter;-><init>(Ljava/io/OutputStream;)V
    :try_end_15
    .catch Ljava/io/IOException; {:try_start_9 .. :try_end_15} :catch_2f
    .catch Ljava/lang/RuntimeException; {:try_start_9 .. :try_end_15} :catch_2f
    .catchall {:try_start_9 .. :try_end_15} :catchall_28

    .line 21
    :try_start_15
    invoke-virtual {p2, v1}, Ljava/lang/Throwable;->printStackTrace(Ljava/io/PrintWriter;)V
    :try_end_18
    .catchall {:try_start_15 .. :try_end_18} :catchall_1e

    .line 22
    :try_start_18
    invoke-virtual {v1}, Ljava/io/PrintWriter;->close()V
    :try_end_1b
    .catch Ljava/io/IOException; {:try_start_18 .. :try_end_1b} :catch_2f
    .catch Ljava/lang/RuntimeException; {:try_start_18 .. :try_end_1b} :catch_2f
    .catchall {:try_start_18 .. :try_end_1b} :catchall_28

    if-eqz v0, :cond_34

    goto :goto_31

    :catchall_1e
    move-exception p0

    .line 20
    :try_start_1f
    invoke-virtual {v1}, Ljava/io/PrintWriter;->close()V
    :try_end_22
    .catchall {:try_start_1f .. :try_end_22} :catchall_23

    goto :goto_27

    :catchall_23
    move-exception v1

    :try_start_24
    invoke-virtual {p0, v1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_27
    throw p0
    :try_end_28
    .catch Ljava/io/IOException; {:try_start_24 .. :try_end_28} :catch_2f
    .catch Ljava/lang/RuntimeException; {:try_start_24 .. :try_end_28} :catch_2f
    .catchall {:try_start_24 .. :try_end_28} :catchall_28

    :catchall_28
    move-exception p0

    if-eqz v0, :cond_2e

    .line 25
    invoke-interface {v0, p1, p2}, Ljava/lang/Thread$UncaughtExceptionHandler;->uncaughtException(Ljava/lang/Thread;Ljava/lang/Throwable;)V

    .line 26
    :cond_2e
    throw p0

    :catch_2f
    if-eqz v0, :cond_34

    .line 25
    :goto_31
    invoke-interface {v0, p1, p2}, Ljava/lang/Thread$UncaughtExceptionHandler;->uncaughtException(Ljava/lang/Thread;Ljava/lang/Throwable;)V

    :cond_34
    return-void
.end method
