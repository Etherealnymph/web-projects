.class final Lcom/etherealnymph/courseflow/RecorderSheet$1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field final synthetic val$handler:Landroid/os/Handler;

.field final synthetic val$recording:[Z

.field final synthetic val$seconds:[I

.field final synthetic val$timer:Landroid/widget/TextView;


# direct methods
.method constructor <init>([Z[ILandroid/widget/TextView;Landroid/os/Handler;)V
    .registers 5

    .line 226
    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$recording:[Z

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$seconds:[I

    iput-object p3, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$timer:Landroid/widget/TextView;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$handler:Landroid/os/Handler;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 5

    .line 229
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$recording:[Z

    const/4 v1, 0x0

    aget-boolean v0, v0, v1

    if-nez v0, :cond_8

    return-void

    .line 230
    :cond_8
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$seconds:[I

    aget v2, v0, v1

    add-int/lit8 v2, v2, 0x1

    aput v2, v0, v1

    .line 231
    sget-object v3, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    div-int/lit8 v2, v2, 0x3c

    .line 232
    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    aget v0, v0, v1

    rem-int/lit8 v0, v0, 0x3c

    invoke-static {v0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v0

    filled-new-array {v2, v0}, [Ljava/lang/Object;

    move-result-object v0

    const-string v1, "%02d:%02d"

    .line 231
    invoke-static {v3, v1, v0}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    iget-object v1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$timer:Landroid/widget/TextView;

    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 233
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$1;->val$handler:Landroid/os/Handler;

    const-wide/16 v1, 0x3e8

    invoke-virtual {v0, p0, v1, v2}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return-void
.end method
