.class public final synthetic Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnClickListener;


# instance fields
.field public final synthetic f$0:Landroid/app/Activity;

.field public final synthetic f$1:Landroid/widget/Spinner;

.field public final synthetic f$2:Landroid/widget/Spinner;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Landroid/widget/Spinner;Landroid/widget/Spinner;)V
    .registers 4

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;->f$0:Landroid/app/Activity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;->f$1:Landroid/widget/Spinner;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;->f$2:Landroid/widget/Spinner;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/content/DialogInterface;I)V
    .registers 5

    const-string p1, "display"

    const/4 p2, 0x0

    .line 29
    iget-object v0, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;->f$0:Landroid/app/Activity;

    invoke-virtual {v0, p1, p2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p1

    .line 121
    invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const-string p2, "font"

    .line 122
    iget-object v1, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;->f$1:Landroid/widget/Spinner;

    invoke-virtual {v1}, Landroid/widget/AdapterView;->getSelectedItemPosition()I

    move-result v1

    invoke-interface {p1, p2, v1}, Landroid/content/SharedPreferences$Editor;->putInt(Ljava/lang/String;I)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const-string p2, "width"

    .line 123
    iget-object p0, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda0;->f$2:Landroid/widget/Spinner;

    invoke-virtual {p0}, Landroid/widget/AdapterView;->getSelectedItemPosition()I

    move-result p0

    invoke-interface {p1, p2, p0}, Landroid/content/SharedPreferences$Editor;->putInt(Ljava/lang/String;I)Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 124
    invoke-virtual {v0}, Landroid/app/Activity;->recreate()V

    return-void
.end method
