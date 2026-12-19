.class final Lcom/etherealnymph/courseflow/AlarmScreen$1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field final synthetic val$countdown:Landroid/widget/TextView;

.field final synthetic val$handler:Landroid/os/Handler;

.field final synthetic val$target:J


# direct methods
.method constructor <init>(Landroid/widget/TextView;JLandroid/os/Handler;)V
    .registers 5

    .line 138
    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$1;->val$countdown:Landroid/widget/TextView;

    iput-wide p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$1;->val$target:J

    iput-object p4, p0, Lcom/etherealnymph/courseflow/AlarmScreen$1;->val$handler:Landroid/os/Handler;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 4

    .line 141
    iget-wide v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$1;->val$target:J

    invoke-static {v0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->-$$Nest$smremainingText(J)Ljava/lang/String;

    move-result-object v0

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$1;->val$countdown:Landroid/widget/TextView;

    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 142
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$1;->val$handler:Landroid/os/Handler;

    const-wide/16 v1, 0x3e8

    invoke-virtual {v0, p0, v1, v2}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return-void
.end method
