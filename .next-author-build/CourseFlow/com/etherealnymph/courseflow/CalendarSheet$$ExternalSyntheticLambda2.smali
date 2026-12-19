.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:[Ljava/time/LocalDate;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store;

.field public final synthetic f$2:Landroid/widget/EditText;

.field public final synthetic f$3:[Z

.field public final synthetic f$4:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$5:[Ljava/lang/Runnable;

.field public final synthetic f$6:Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>([Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Store;Landroid/widget/EditText;[ZLcom/etherealnymph/courseflow/MainActivity;[Ljava/lang/Runnable;Ljava/lang/Runnable;)V
    .registers 8

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$0:[Ljava/time/LocalDate;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$1:Lcom/etherealnymph/courseflow/Store;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$2:Landroid/widget/EditText;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$3:[Z

    iput-object p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$4:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$5:[Ljava/lang/Runnable;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$6:Ljava/lang/Runnable;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    .line 215
    iget-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$0:[Ljava/time/LocalDate;

    const/4 v0, 0x0

    aget-object p1, p1, v0

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    .line 216
    iget-object v1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$1:Lcom/etherealnymph/courseflow/Store;

    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :cond_13
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_2e

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 217
    iget-object v4, v3, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    invoke-virtual {v4, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_13

    .line 218
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {v2, v3}, Ljava/util/ArrayList;->remove(Ljava/lang/Object;)Z

    .line 222
    :cond_2e
    new-instance v2, Lcom/etherealnymph/courseflow/Store$Holiday;

    invoke-direct {v2}, Lcom/etherealnymph/courseflow/Store$Holiday;-><init>()V

    .line 223
    iput-object p1, v2, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    .line 224
    iget-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$2:Landroid/widget/EditText;

    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Holiday;->name:Ljava/lang/String;

    .line 225
    iget-object v3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$3:[Z

    aget-boolean v3, v3, v0

    iput-boolean v3, v2, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    .line 226
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {v3, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 227
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 228
    iget-object v1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$4:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->scheduleAll(Landroid/content/Context;)V

    const-string v1, ""

    .line 229
    invoke-virtual {p1, v1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 230
    iget-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$5:[Ljava/lang/Runnable;

    aget-object p1, p1, v0

    invoke-interface {p1}, Ljava/lang/Runnable;->run()V

    iget-object p0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda2;->f$6:Ljava/lang/Runnable;

    if-eqz p0, :cond_6d

    .line 231
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_6d
    return-void
.end method
