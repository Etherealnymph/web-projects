.class public final Lcom/etherealnymph/guanlan/GuanlanApp;
.super Landroid/app/Application;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# direct methods
.method public constructor <init>()V
    .registers 1

    .line 7
    invoke-direct {p0}, Landroid/app/Application;-><init>()V

    return-void
.end method


# virtual methods
.method public final onCreate()V
    .registers 3

    .line 11
    invoke-super {p0}, Landroid/app/Application;->onCreate()V

    .line 13
    invoke-static {}, Ljava/lang/Thread;->getDefaultUncaughtExceptionHandler()Ljava/lang/Thread$UncaughtExceptionHandler;

    move-result-object v0

    .line 15
    new-instance v1, Lcom/etherealnymph/guanlan/GuanlanApp$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, v0}, Lcom/etherealnymph/guanlan/GuanlanApp$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/guanlan/GuanlanApp;Ljava/lang/Thread$UncaughtExceptionHandler;)V

    invoke-static {v1}, Ljava/lang/Thread;->setDefaultUncaughtExceptionHandler(Ljava/lang/Thread$UncaughtExceptionHandler;)V

    return-void
.end method
